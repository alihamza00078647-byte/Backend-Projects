const express = require('express');
const imgRouter = express.Router();



// Controller
const imgController = require('../controller/imgController');


imgRouter.get('/', (req, res, next) => {
    res.render('index');
});


imgRouter.post('/convert', imgController.getImage);

imgRouter.post('/download', imgController.postDownloadedImage);


exports.imgRouter = imgRouter;