const express = require('express');
const app = express();
const multer = require('multer');
const ejs = require('ejs');



// Core
const path = require('path');

// Local 
const rootDir = require('./utils/path');
const { imgRouter } = require('./Router/img');




app.use(express.urlencoded());
app.set('views', 'views');
app.set('view engine', 'ejs');


const randomString = (len) => {
    let res = "";
    const alpha = "asdfghjklqwertyuiopzxcvbnm";
    for (i = 0; i < len; i++){
        res += alpha[Math.floor(Math.random() * alpha.length)];
    }
    return res;
}

const storage = multer.diskStorage({
    destination : (req, file, cb) => {
        if (file.mimetype.startsWith('image/')){
            cb(null, 'uploads/')
        }
    },

    filename : (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, randomString(10) + '-' + file.originalname);
        }
    }
});


const fileFilter = (req, file, cb) => {
    const allowedType = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (allowedType.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(null, false);
    }
}


const multerOptions = {
    fileFilter, 
    storage
}

app.use(multer(multerOptions).single('photo'));
app.use(imgRouter);




app.use(express.static(path.join(rootDir, 'public')));

const port = 4000;
app.listen(port, () => {
    console.log(`Server Running at http://localhost:${port}`);
})