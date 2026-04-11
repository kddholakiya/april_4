const app = require('express').Router();

function dlogs(req:any, res:any, next:any) {
  console.log("hello from routes>>>>>>>>>>>>")
  next();
}
// CommonBase Route
const userRoutes = require("./v1/user.routes");
app.use('/users',  userRoutes);

module.exports = app;
