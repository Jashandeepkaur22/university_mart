import express from "express";
import cors from "cors";
import { createuniversity, DeleteUniversity, GetUnuiversity, Updateuniversity } from "./controllers/university.js";
import multer from "multer";
import {  CreateProduct, DeleteProduct, GetProductDetails, GetProductsByDepartment, UpdateProduct } from "./controllers/Products.js";
import { createDepartment, DeleteDepartment, GetDepartment, UpdateDepartment } from "./controllers/department.js";
import { ChangePassword, EditProfile, login, Register } from "./controllers/User.js";
import { allowRoles, verifyToken } from "./middleware/auth.js";

const app=express();
app.use(express.json());
app.use(cors());

// Only a logged-in admin can add, change or delete data
const adminOnly=[verifyToken,allowRoles("admin")];

//University module
//http://localhost:8081/university
const storageUniv=multer.diskStorage({
    destination:"uploadsUniv/",
    filename:(req,file,cb)=>{
        cb(null,`${Date.now()}--${file.originalname}`);
    },
});
const uploadsUniv=multer({
    storage:storageUniv,
});

app.post("/university",adminOnly,uploadsUniv.single("image"),createuniversity);
app.put("/university",adminOnly,uploadsUniv.single("image"),Updateuniversity);
app.delete("/university",adminOnly,DeleteUniversity);
app.get("/university",GetUnuiversity);



//department module  // //http://localhost:8081/department
const storageDep = multer.diskStorage({
    destination:"uploadDep/",
    filename:(req,file,cb)=>{
        cb(null,`${Date.now()}--${file.originalname}`);
    },
});
const uploadsDep = multer({
    storage:storageDep
});
app.post("/department",adminOnly,uploadsDep.single("image"),createDepartment);
app.put("/department",adminOnly,uploadsDep.single("image"),UpdateDepartment);
app.delete("/department",adminOnly,DeleteDepartment);
app.get("/department",GetDepartment);

 
//product module
const storagePrd = multer.diskStorage({
    destination:"uploadPrds/",
    filename:(req,file,cb)=>{
        cb(null,`${Date.now()}--${file.originalname}`);
    },
});
const uploadsPrd = multer({
    storage:storagePrd
});
//http://localhost:8081/product
app.post("/product",adminOnly,uploadsPrd.array("images"),CreateProduct);
app.put("/product",adminOnly,uploadsPrd.array("images"),UpdateProduct);
app.delete("/product",adminOnly,DeleteProduct);
app.get("/product",GetProductsByDepartment);
app.get("/productDetails",GetProductDetails);
// app.put("/UpdatePoduct",UpdateProductQty);




//user model   
 app.post("/register",Register);
 app.post("/login",login);
app.put("/password",verifyToken,ChangePassword);
app.put("/editprofile",verifyToken,EditProfile);


app.use(express.static("uploadsUniv/"));
app.use(express.static("uploadDep/"));
app.use(express.static("uploadPrds/"));

export default app;
