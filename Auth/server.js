import app from "./src/app.js";
import connectDB from "./src/config/database.js";


connectDB();

const port = process.env.PORT;
app.listen(port, () => {
    console.log(`Server Running at http://localhost:${port}`);
});