const jwt = require("jsonwebtoken");
const roleModel = require("../modules/roleModel.js");

const managerAuthCheck = async (req, res, next) => {
    try {
        const token = req.cookies?.managertoken;
        if (!token) {
            console.log("No Token Found");
            return res.redirect("/manager/managerlogin/view");
        }

        const data = jwt.verify(token, process.env.JWT_SECRET_KEY || "secret");

        const manager = await roleModel.findById(data.id);
        if (!manager || !manager.token || manager.token !== token) {
            console.log("Token revoked or invalid");
            return res.redirect("/manager/managerlogin/view");
        }

        req.manager = data;
        next();

    } catch (err) {
        console.log("Invalid Token", err);
        return res.redirect("/manager/managerlogin/view");
    }
};

module.exports = managerAuthCheck;