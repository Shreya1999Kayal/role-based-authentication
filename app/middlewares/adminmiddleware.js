const jwt = require("jsonwebtoken");
const roleModel = require("../modules/roleModel.js");

const adminAuthCheck = async (req, res, next) => {
    try {
        const token = req.cookies?.admintoken;
        if (!token) {
            console.log("No Token Found");
            return res.redirect("/admin/adminlogin/view");
        }

        const data = jwt.verify(token, process.env.JWT_SECRET_KEY || "secret");

        const admin = await roleModel.findById(data.id);
        if (!admin || !admin.token || admin.token !== token) {
            console.log("Token revoked or invalid");
            return res.redirect("/admin/adminlogin/view");
        }

        req.admin = data;
        next();

    } catch (err) {
        console.log("Invalid Token", err);
        return res.redirect("/admin/adminlogin/view");
    }
};

module.exports = adminAuthCheck;