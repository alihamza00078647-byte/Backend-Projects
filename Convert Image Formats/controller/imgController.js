const sharp = require('sharp');
const rootDir = require('../utils/path');
const path = require('path');
const fs = require('fs');



const randomName = () => {
    const alpha = "asdfghjklqwertyuiopzxcvbnm";
    let name = "";
    for (let i = 0; i < 10; i++) {
        name += alpha[Math.floor(Math.random() * (alpha.length-1))];
    }
    return name;
};


exports.getImage = async (req, res, next) => {

    try {
        if (!req.file) {
            return res.status(400).render('error');
        }
        
        const format = req.body.format.toLowerCase();
        // console.log(req.body);


        if (format === 'webp') {

            const fileName = `${randomName()}.webp`.trim();
            const outputPath = path.join(rootDir, 'public', fileName);
            
            const currentPhotoPath = req.file.path;
            
            await sharp(currentPhotoPath)
            .resize(1200, 1000, {
                fit : 'cover',
                background: { r: 0, g: 0, b: 0, alpha: 0 } // Empty space transparent rakhta hai
            })
            .webp({quality : 80})
            .toFile(outputPath)
            
            
            fs.unlink(currentPhotoPath, (err) => {
                console.error('Error While Writing Image', err);
            });
            
            return res.render('convert', {
                ImageUrl : `${fileName}`,
                message : `DownLoad The Uploaded Image`
            });
        } 
    } catch (err) {
        return res.render('error');
    }
}



exports.postDownloadedImage = (req, res, next) => {
    // console.log(req.body);
    const {DownloadImage} = req.body;
    const pathDownload = path.join(rootDir, 'public', DownloadImage);

    res.download(pathDownload, (err) => {
        if (err) {
            console.error('Download Error');
        }
    })
}