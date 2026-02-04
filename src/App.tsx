import { useEffect, useState } from "react";
import { useZoho } from "./hooks/ZohoContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaFileExcel, FaSpinner, FaCheck, FaUpload, FaBoxOpen } from "react-icons/fa";
import * as XLSX from "xlsx";
import "./App.css";

// 1. Точная структура колонок из твоего файла
interface ExcelRow {
  "Nazwa towaru": string;
  "Grupa": string;
  "Cena netto": number | string; // Может прийти как строка "120,50"
  "Ilość": number | string;
  "Kod"?: string;
  [key: string]: any; 
}

interface ProcessLog {
  id: number;
  message: string;
  type: "info" | "success" | "error" | "warning";
}

function App() {
  const { zohoReady, zohoData, zohoObj } = useZoho();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<ProcessLog[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ExcelRow[]>([]);
  const [progress, setProgress] = useState(0);

  const addLog = (message: string, type: "info" | "success" | "error" | "warning" = "info") => {
    setLogs((prev) => [...prev, { id: Date.now(), message, type }]);
    setTimeout(() => {
        const logContainer = document.getElementById("log-container");
        if (logContainer) logContainer.scrollTop = logContainer.scrollHeight;
    }, 100);
  };

  // Функция для чистки чисел (меняет запятую на точку, убирает пробелы)
  const parseNumber = (val: any): number => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    const cleanStr = val.toString().replace(/\s/g, '').replace(/,/g, '.');
    const num = parseFloat(cleanStr);
    return isNaN(num) ? 0 : num;
  };

  // 2. Загрузка Excel
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        // Проверка типа для TypeScript
        if (typeof bstr !== 'string') return;

        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<ExcelRow>(ws);
        console.log("Parsed Excel Data:", data);
        setParsedData(data);
        addLog(`Файл загружен. Строк: ${data.length}`, "success");
      } catch (err) {
        console.error(err);
        addLog("Ошибка чтения файла", "error");
      }
    };
    reader.readAsBinaryString(selectedFile);
  };

  // 3. Маппинг (Типы продуктов по Группе)
  const getProductAttributes = (row: ExcelRow) => {
    const group = (row["Grupa"] || "").toUpperCase();
    const attributes: any = {};

    // !!! ВАЖНО: Замени 'Product_Category' на реальное API Name поля в CRM !!!
    if (group.includes("SKRZYDŁA")) {
      attributes["Product_Category"] = "DRZWI POKOJOWE"; 
    } 
    else if (group.includes("OŚCIEŻNICA REGULOWANA")) {
      attributes["Product_Category"] = "OŚCIEŻNICA REGULOWANA";
    }
    else if (group.includes("OŚCIEŻNICA STAŁA")) {
      attributes["Product_Category"] = "OŚCIEŻNICA STAŁA";
    }
    else if (group.includes("ZABUDOWA")) {
      attributes["Product_Category"] = "ZABUDOWA WZOS";
    }

    return attributes;
  };

  // 4. Импорт
  const handleImport = async () => {
    if (!zohoObj || !parsedData.length || !zohoData.EntityId) return;
    
    setLoading(true);
    setProgress(0);
    setLogs([]);
    addLog("Старт импорта...", "info");

    const orderId = zohoData.EntityId;
    const itemsToAdd: any[] = [];

    // НАСТРОЙКИ API ИМЕН (Проверь в CRM!)
    const MODULE_ORDERS = "Sales_Orders"; 
    const MODULE_PRODUCTS = "Products";
    const SUBFORM_NAME = "Ordered_Items"; 

    try {
      for (let i = 0; i < parsedData.length; i++) {
        const row = parsedData[i];
        const productName = row["Nazwa towaru"];
        const productCode = row["Kod"];
        
        setProgress(Math.round(((i + 1) / parsedData.length) * 100));

        if (!productName) {
            addLog(`Строка ${i + 2}: Пропущена (нет названия)`, "warning");
            continue;
        }

        const unitPrice = parseNumber(row["Cena netto"]);
        const quantity = parseNumber(row["Ilość"]) || 1;

        // 1. Поиск
        let productId = null;
        // Экранируем спецсимволы (скобки, плюсы) для поиска
        const safeName = productName.replace(/([()])/g, "\\$1"); 
        // @ts-ignore - criteria search
        const searchCriteria = `((Product_Name:equals:${encodeURIComponent(safeName)}))`;
        
        try {
            // Исправление ошибки TypeScript: приводим к any, так как метода может не быть в типах
            const searchResp = await (zohoObj.CRM.API as any).searchRecords({
                Entity: MODULE_PRODUCTS,
                Type: "word", // 'word' работает лучше для неточных совпадений, 'criteria' для точных
                Query: productName
            });

            if (searchResp.data && searchResp.data.length > 0) {
                productId = searchResp.data[0].id;
                addLog(`[${i+1}] Найден: ${productName.substring(0, 20)}...`, "success");
            } else {
                // 2. Создание
                addLog(`[${i+1}] Создаем: ${productName.substring(0, 20)}...`, "info");
                
                const productData = {
                    "Product_Name": productName,
                    "Unit_Price": unitPrice,
                    "Product_Code": productCode, 
                    "Vendor_Name": "VIVENTO",
                    "Description": `Grupa: ${row["Grupa"]}`,
                    ...getProductAttributes(row)
                };

                const createResp = await zohoObj.CRM.API.insertRecord({
                    Entity: MODULE_PRODUCTS,
                    APIData: productData
                });

                if (createResp.data && createResp.data[0].code === "SUCCESS") {
                    productId = createResp.data[0].details.id;
                    addLog(`[${i+1}] Создан!`, "success");
                } else {
                    addLog(`[${i+1}] Ошибка создания: ${JSON.stringify(createResp.data[0])}`, "error");
                    continue;
                }
            }

            // 3. Подготовка для заказа
            if (productId) {
                itemsToAdd.push({
                    "product": { "id": productId }, 
                    "Quantity": quantity,
                    "Net_Total": unitPrice * quantity,
                    "Unit_Price": unitPrice,
                    "Discount": 0,
                    // "Tax": 0
                });
            }

        } catch (rowErr) {
            console.error(rowErr);
            addLog(`Сбой на строке ${i+1}`, "error");
        }
      }

      // В. Обновление заказа
      if (itemsToAdd.length > 0) {
          addLog(`Добавление ${itemsToAdd.length} товаров в заказ...`, "info");
          
          const updateData: any = {
              id: orderId,
          };
          updateData[SUBFORM_NAME] = itemsToAdd;

          // Исправление ошибки TypeScript: приводим к any, чтобы VS Code не ругался на updateRecord
          const updateResp = await (zohoObj.CRM.API as any).updateRecord({
              Entity: MODULE_ORDERS,
              APIData: updateData
          });

          if (updateResp.data && updateResp.data[0].code === "SUCCESS") {
              addLog("ГОТОВО! Заказ обновлен.", "success");
              toast.success("Импорт завершен!");
              setTimeout(() => {
                  window.ZOHO.CRM.UI.Popup.closeReload();
              }, 3000);
          } else {
              addLog(`Ошибка обновления заказа: ${JSON.stringify(updateResp)}`, "error");
          }
      } else {
          addLog("Нет товаров для добавления.", "warning");
      }

    } catch (err: any) {
        console.error("Global Error", err);
        addLog(`Критическая ошибка: ${err.message}`, "error");
    } finally {
        setLoading(false);
    }
  };

  if (!zohoReady) {
    return <div className="loading-center"><FaSpinner className="spinner icon-spin"/> Загрузка...</div>;
  }

  return (
    <div className="import-widget">
      <ToastContainer position="top-center" theme="colored" />
      <div className="header-section">
        <h2>Импорт VIVENTO</h2>
        <p className="subtitle">ID заказа: {zohoData.EntityId}</p>
      </div>

      <div className="content-wrapper">
        <div className={`upload-area ${file ? 'has-file' : ''}`}>
            <input type="file" id="fileImport" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} />
            <label htmlFor="fileImport">
                {file ? <FaFileExcel className="file-icon success"/> : <FaUpload className="file-icon"/>}
                <div className="file-info">{file ? file.name : "Выбрать Excel"}</div>
            </label>
        </div>

        {parsedData.length > 0 && (
            <div className="stats-panel">
                <div className="stat-item"><FaBoxOpen /> <strong>{parsedData.length}</strong></div>
                <button className="run-btn" onClick={handleImport} disabled={loading}>
                    {loading ? <FaSpinner className="spinner"/> : "Загрузить"}
                </button>
            </div>
        )}

        {loading && (
            <div className="progress-bar-container">
                <div className="progress-bar" style={{width: `${progress}%`}}></div>
            </div>
        )}

        <div className="logs-container" id="log-container">
            {logs.map((log) => (
                <div key={log.id} className={`log-entry ${log.type}`}>
                    <span className="log-time">{new Date(log.id).toLocaleTimeString()}</span>
                    <span className="log-msg">{log.message}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default App;
