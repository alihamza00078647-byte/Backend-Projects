const sharp = require('sharp');
const rootDir = require('../utils/path');
const path = require('path');
const fs = require('fs').promises;
const cron = require('node-cron');


// Generate Random Number
const randomName = () => {
    const alpha = "asdfghjklqwertyuiopzxcvbnm";
    let name = "";
    for (let i = 0; i < 10; i++) {
        name += alpha[Math.floor(Math.random() * (alpha.length-1))];
    }
    return name;
};

cron.schedule('0 * * * *', async () => { // 0 means -> Run in one hour (* stars -> in one Minute)
    console.log("Start Work");
    const folderPathToDelete = path.join(rootDir, 'public');
    const date = Date.now();
    const expiryTime = 60 * 60 * 1000; // One hour Expiray Time.

    try {
        const files = await fs.readdir(folderPathToDelete);
        for (const file of files) {
            const filePath = path.join(folderPathToDelete, file);
            
            // File ki stats (creation time) check karein
            const stats = await fs.stat(filePath);  // Check the Meta Data of File.
            // date (MiliSec) mein minus with created Time
            const fileAge = date - stats.mtimeMs; // mtimeMs -> Last modified Time in MiliSecs
            if (fileAge > expiryTime){
                await fs.unlink(filePath);
                console.log(`Delete prevouis data :${file}`);
            }
        }
    } catch (err) {
        console.error('Cron job error:', err);
    }
});






exports.getImage = async (req, res, next) => {

    try {
        if (!req.file) {
            return res.status(400).render('error');
        }
        
        const format = req.body.format.toLowerCase();
        const baseName = `${randomName()}`;
        const currentPhotoPath = req.file.path;
        let outputPath = "";
        let fileName = ""
        
        
        if (format === 'webp') {    
            fileName = `${baseName}.webp`;
            outputPath = path.join(rootDir, 'public', fileName);
            
            await sharp(currentPhotoPath)
            .resize(1200, 1000, {
                fit : 'cover',
                background: { r: 0, g: 0, b: 0, alpha: 0 } // Empty space transparent rakhta hai
            })
            .webp({quality : 80})
            .toFile(outputPath)  

        } else if (format === 'jpg' || format === 'jpeg') {
            fileName = `${baseName}.jpg`;
            outputPath = path.join(rootDir, 'public', fileName);

            await sharp(currentPhotoPath)
            .resize(1200, 1000, {
                fit : 'cover',
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .jpeg({quality : 80})
            .toFile(outputPath)
        } else if (format === 'png') {
            fileName = `${baseName}.png`;
            outputPath = path.join(rootDir, 'public', fileName);

            await sharp(currentPhotoPath)
            .resize(1200, 1000, {
                fit : 'cover',
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .png({quality : 80})
            .toFile(outputPath)
        } else if (format === 'avif') {
            fileName = `${baseName}.avif`;
            outputPath = path.join(rootDir, 'public', fileName);

            await sharp(currentPhotoPath)
            .resize(1200, 1000, {
                fit : 'cover',
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .avif({quality : 50, effort : 2})
            .toFile(outputPath)
        }

        await fs.unlink(currentPhotoPath);
        
        return res.render('convert', {
            ImageUrl : `${fileName}`,
            format : format,
            message : `DownLoad The Uploaded Image`
        });
    } catch (err) {
        return res.render('error');
    }
}



exports.postDownloadedImage = (req, res, next) => {
    const {DownloadImage} = req.body;
    
    const pathDownload = path.join(rootDir, 'public', DownloadImage);
    
    res.download(pathDownload, (err) => {
        if (err) {
            console.error('Download Error');
        }
    })
}



/** const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

// Har ghante check karega (0 * * * *)
cron.schedule('0 * * * *', () => {
    const folderPath = path.join(__dirname, 'public');
    const now = Date.now();
    const expiryTime = 60 * 60 * 1000; // 1 hour

    fs.readdir(folderPath, (err, files) => {
        if (err) return console.log(err);

        files.forEach(file => {
            const filePath = path.join(folderPath, file);
            
            // File ki stats (creation time) check karein
            const stats = fs.statSync(filePath);
            const fileAge = now - stats.mtimeMs;

            if (fileAge > expiryTime) {
                fs.unlinkSync(filePath);
                console.log(`Cron: Deleted old file ${file}`);
            }
        });
    });
}); */