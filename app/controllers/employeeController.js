const roleModel = require("../modules/roleModel.js")
const jwt = require("jsonwebtoken")
const bcryptjs = require("bcryptjs")

class EmployeeController {
 
    async employeeCheck(req, res, next) {
        try {
            if (req.employee) {
                next()
            }
            else {
                res.redirect("/employee/employeelogin/view")
            }
        }
        catch (err) {
            console.log(err)
        }
    }
    async login(req, res) {
        try {
            return res.render("employeelogin")

        }
        catch (err) {
            console.log(err)
        }

    }
    async logincreate(req, res) {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!(email && password)) {
            req.flash("error", "All fields are required.");
            return res.redirect("/employee/employeelogin/view");
        }

        const employee = await roleModel.findOne({ email });

        // Check credentials
        if (employee && employee.role === "employee" && await bcryptjs.compare(password, employee.password)) {
            // Generate JWT
            const token = jwt.sign({
                id: employee._id,
                name: employee.name,
                email: employee.email,
                role: employee.role
            }, process.env.JWT_SECRET_KEY, { expiresIn: "10h" });

            // Store the token in DB
            employee.token = token;
            await employee.save();

            // Set cookie
            res.cookie("employeetoken", token, {
                httpOnly: true,
                secure: false,  // set true if HTTPS
                maxAge: 10 * 60 * 60 * 1000 // 10 hours
            });

            req.flash("success", "Logged in successfully.");
            return res.redirect("/employee/listemployee");
        }

        // Invalid credentials
        console.log("Login failed");
        req.flash("error", "Login Failed. Try again.");
        return res.redirect("/employee/employeelogin/view");

    } catch (err) {
        console.log(err);
        req.flash("error", "Server error. Try again.");
        return res.redirect("/employee/employeelogin/view");
    }
}
    async listemployee(req, res) {
        try {
            const data = await roleModel.find({ role: "employee" })
            return res.render("listemployee", {
                total: data.length,
                data: data
            })
        }
        catch (err) {
            console.log(err)
        }
    }
    async addemployee(req, res) {
        try {
            return res.render("addemployee", {
            })
        }
        catch (err) {
            console.log(err)
        }

    }
    async storeemployee(req, res) {
        try {
            const { name, empid, phno, password, email, address, dept, salary } = req.body
            const salt = await bcryptjs.genSalt(10);
            const hashedPassword = await bcryptjs.hash(password, salt);
            const data = new roleModel({
                name,
                empid,
                phno,
                email,
                address,
                dept,
                password:hashedPassword,
                salary,
                role: "employee"
            });
            await data.save();
            res.redirect('/employee/listemployee');
        }
        catch (err) {
            console.log(err)
        }

    }
     
    async viewemployee(req, res) {
        try {
            const data = await roleModel.findById(req.params.id)
            res.render("viewemployee", { data })
        }
        catch (err) {
            console.log(err)

        }

    }

   
   async logoutemployee(req, res) {
    try {
        const employeeId = req.employee?.id;  // from middleware
        if (employeeId) {
            await roleModel.findByIdAndUpdate(employeeId, { token: null });
        }

        res.clearCookie("employeetoken");
        req.flash("success", "Logged out successfully.");
        return res.redirect("/employee/employeelogin/view");

    } catch (err) {
        console.log(err);
        req.flash("error", "Logout failed. Try again.");
        return res.redirect("/employee/listemployee");
    }
}

}

module.exports = new EmployeeController()