const jwt = require("jsonwebtoken");
const roleModel = require("../modules/roleModel.js");

const employeeAuthCheck = async (req, res, next) => {
    try {
        const token = req.cookies?.employeetoken;
        if (!token) {
            console.log("No Token Found");
            return res.redirect("/employee/employeelogin/view");
        }

        const data = jwt.verify(token, process.env.JWT_SECRET_KEY || "secret");

        const employee = await roleModel.findById(data.id);
        if (!employee || !employee.token || employee.token !== token) {
            console.log("Token revoked or invalid");
            return res.redirect("/employee/employeelogin/view");
        }

        req.employee = data;
        next();

    } catch (err) {
        console.log("Invalid Token", err);
        return res.redirect("/employee/employeelogin/view");
    }
};

module.exports = employeeAuthCheck;