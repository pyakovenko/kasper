import fs from 'fs';
import archiver from 'archiver';
import path from 'path';

const outputPath = 'widget.zip';
const output = fs.createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', function () {
    console.log(archive.pointer() + ' total bytes');
    console.log('Архив создан: widget.zip');
});

archive.on('error', function (err) { throw err; });

archive.pipe(output);
archive.directory('dist/', false); // Берем содержимое папки dist
archive.finalize();