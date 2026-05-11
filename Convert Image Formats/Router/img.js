const rootDir = require('../utils/path');
const path = require('path');
const fs = require('fs');

const express = require('express');
const imgRouter = express.Router();
const sharp = require('sharp');


// Controller
const imgController = require('../controller/imgController');


// Generate Random Name for the downloaded file
// const randomName = () => {
//     const alpha = "asdfghjklqwertyuiopzxcvbnm";
//     let name = "";
//     for (i = 0; i < 10; i++) {
//         name += alpha[Math.floor(Math.random() * alpha.length)];
//     }
//     return name;
// };


imgRouter.get('/', (req, res, next) => {
    res.render('index');
});


imgRouter.post('/convert', imgController.getImage);

imgRouter.post('/download', imgController.postDownloadedImage);


exports.imgRouter = imgRouter;