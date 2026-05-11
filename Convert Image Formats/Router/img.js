const rootDir = require('../utils/path');
const path = require('path')

const express = require('express');
const imgRouter = express.Router();
const sharp = require('sharp');



// Generate Random Name for the downloaded file
const randomName = () => {
    const alpha = "asdfghjklqwertyuiopzxcvbnm";
    let name = "";
    for (i = 0; i < 10; i++) {
        name += alpha[Math.floor(Math.random() * alpha.length)];
    }
    return name;
};


imgRouter.get('/', (req, res, next) => {
    res.render('index');
});


imgRouter.post('/convert', async (req, res, next) => {
    if (!req.file) {
        return res.status(400).render('error');
    }
    
    const format = req.body.format.toLowerCase();

    // console.log(typeof format, req.file.path);
    
    if (format === 'webp') {
        const fileName = `${randomName()}.webp`;
        const output = path.join(rootDir, 'uploads', fileName);

        
        sharp(req.file.path)
        .resize(800, 1000, {
            fit : 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 } //// Empty space transparent rakhta hai
        })
        .webp({quality : 80})
        .toFile(outputPath)

        await fstat.unlink(req.file.path);

        return res.render('convert', {
            ImageUrl : `/uploads/${fileName}`,
            message : "Ok hu gaya!"
        });
       
    } else if (format === 'jpg') {

    } else if (format === 'png') {

    } else if (format === 'jpeg') {

    } else if (format === 'ico') {

    } else {
        return res.render('error');
    }

    console.log(req.body.format);
    console.log(req.file);
    res.sendFile(path.join(rootDir, 'views', 'convert.html'));
});


exports.imgRouter = imgRouter;