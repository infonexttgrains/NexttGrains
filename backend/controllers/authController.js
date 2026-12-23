import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createClient } from "@supabase/supabase-js";
import {
    notifyCustomerWelcome,
    notifyVendorRegistration,
} from "../services/emailService.js";

const getSupabaseAdmin = () => {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
};


// =======================
// SUPABASE SYNC (Customer)
// =======================

export const supabaseSync = async (req, res) => {
    try {
        const {
            accessToken,
            name: bodyName,
            phone: bodyPhone,
            role: bodyRole,
            businessName: bodyBusinessName,
        } = req.body;
        const targetRole = bodyRole === "vendor" ? "vendor" : "customer";

        if (!accessToken) {
            return res.status(400).json({
                success: false,
                message: "Supabase access token is required",
            });
        }

        const supabaseAdmin = getSupabaseAdmin();
        if (!supabaseAdmin) {
            return res.status(500).json({
                success: false,
                message: "Supabase is not configured on the server",
            });
        }

        const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
        if (authError || !authData?.user) {
            return res.status(401).json({
                success: false,
                message: authError?.message || "Invalid Supabase session",
            });
        }

        const sbUser = authData.user;
        const email = (sbUser.email || "").toLowerCase().trim();
        const provider = sbUser.app_metadata?.provider || "email";
        const metaName =
            bodyName ||
            sbUser.user_metadata?.full_name ||
            sbUser.user_metadata?.name ||
            (email ? email.split("@")[0] : "NexttGrains User");

        const rawPhone = String(bodyPhone || sbUser.user_metadata?.phone || sbUser.phone || "")
            .replace(/\D/g, "")
            .slice(-10);
        const validPhone = /^[6-9]\d{9}$/.test(rawPhone) ? rawPhone : undefined;

        let user = await User.findOne({ supabaseId: sbUser.id, role: targetRole });
        if (!user && email) {
            user = await User.findOne({ email, role: targetRole });
        }

        if (user) {
            let changed = false;
            if (!user.supabaseId) {
                user.supabaseId = sbUser.id;
                changed = true;
            }
            if (!user.authProvider && provider) {
                user.authProvider = provider;
                changed = true;
            }
            if (targetRole === "vendor" && bodyBusinessName && !user.businessName) {
                user.businessName = bodyBusinessName.trim();
                changed = true;
            }
            if (validPhone && !user.phone) {
                const phoneTaken = await User.findOne({ phone: validPhone, _id: { $ne: user._id } });
                if (!phoneTaken) {
                    user.phone = validPhone;
                    changed = true;
                }
            }
            if (changed) {
                await user.save();
            }
        } else {
            let phoneToSave = validPhone;
            if (phoneToSave) {
                const phoneTaken = await User.findOne({ phone: phoneToSave });
                if (phoneTaken) {
                    phoneToSave = undefined;
                }
            }

            if (targetRole === "vendor") {
                const storeName = (bodyBusinessName || sbUser.user_metadata?.businessName || "").trim();
                user = await User.create({
                    name: metaName,
                    email,
                    ...(phoneToSave ? { phone: phoneToSave } : {}),
                    businessName: storeName,
                    supabaseId: sbUser.id,
                    authProvider: provider === "google" ? "google" : "email",
                    role: "vendor",
                    isVerified: true,
                    vendorProfile: {
                        storeName,
                        vendorApprovalStatus: "Pending",
                    },
                });
                notifyVendorRegistration({ vendor: user }).catch(() => {});
            } else {
                user = await User.create({
                    name: metaName,
                    email,
                    ...(phoneToSave ? { phone: phoneToSave } : {}),
                    supabaseId: sbUser.id,
                    authProvider: provider === "google" ? "google" : "email",
                    role: "customer",
                    isVerified: true,
                });
                notifyCustomerWelcome(user).catch(() => {});
            }
        }

        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked.",
            });
        }

        const token = generateToken(user._id);
        const profileComplete =
            targetRole === "vendor"
                ? Boolean((user.businessName || user.vendorProfile?.storeName) && user.phone)
                : true;

        return res.status(200).json({
            success: true,
            token,
            profileComplete,
            user: {
                id: user._id,
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone || "",
                businessName: user.businessName || "",
                role: user.role,
            },
        });
    } catch (error) {
        console.error("SUPABASE SYNC ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Authentication sync failed",
        });
    }
};

// =======================
// Generate JWT Token
// =======================

const generateToken = (id) => {

    return jwt.sign(

        { id },

        process.env.JWT_SECRET,

        {

            expiresIn: "7d"

        }

    );

};


// =======================
// REGISTER USER
// =======================

export const registerUser = async (req, res) => {

    try {

        const {

            name,
            email,
            phone,
            password

        } = req.body;


        if (

            !name ||
            !email ||
            !phone ||
            !password

        ) {

            return res.status(400).json({

                success: false,

                message: "Please fill all fields"

            });

        }


const existingEmail = await User.findOne({
    email,
    role: "customer"
});

if (existingEmail) {
    return res.status(400).json({
        success: false,
        message: "Customer email already exists"
    });
}



        const existingPhone = await User.findOne({

            phone

        });


        if (existingPhone) {

            return res.status(400).json({

                success: false,

                message: "Phone already exists"

            });

        }


        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(

            password,

            salt

        );


        const user = await User.create({

            name,

            email,

            phone,

            password: hashedPassword

        });


        const token = generateToken(

            user._id

        );

        notifyCustomerWelcome(user).catch(() => {});

        res.status(201).json({

            success: true,

            message: "Registration Successful",

            token,

            user: {

                id: user._id,

                name: user.name,

                email: user.email,

                phone: user.phone

            }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};




// =======================
// LOGIN USER
// =======================

export const loginUser = async (req, res) => {

    try {

        const {

            email,

            password

        } = req.body;


        if (

            !email ||

            !password

        ) {

            return res.status(400).json({

                success: false,

                message: "Please enter email and password"

            });

        }


        const user = await User.findOne({
    email,
    role: "customer"
});


        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }


        const isMatch = await bcrypt.compare(

            password,

            user.password

        );


        if (!isMatch) {

            return res.status(401).json({

                success: false,

                message: "Invalid Credentials"

            });

        }


        const token = generateToken(

            user._id

        );


        res.status(200).json({

            success: true,

            message: "Login Successful",

            token,

            user: {

                id: user._id,

                name: user.name,

                email: user.email,

                phone: user.phone

            }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// =======================
// ADMIN LOGIN
// =======================

export const adminLogin = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Please enter email and password"
            });

        }

        const admin = await User.findOne({

            email,
            role: "admin"

        });

        if (!admin) {

            return res.status(404).json({

                success: false,
                message: "Admin not found"

            });

        }

        const match = await bcrypt.compare(

            password,
            admin.password

        );

        if (!match) {

            return res.status(401).json({

                success: false,
                message: "Invalid Credentials"

            });

        }

        const token = generateToken(admin._id);

        res.status(200).json({

            success: true,

            message: "Admin Login Successful",

            token,

            user: {

                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role

            }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

};

// =======================
// ADMIN REGISTER (ONE TIME)
// =======================

export const adminRegister = async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            password
        } = req.body;

        const existingEmail = await User.findOne({
    email,
    role: "admin"
});

if (existingEmail) {
    return res.status(400).json({
        success: false,
        message: "Admin email already exists"
    });
}
        const existingPhone = await User.findOne({
            phone
        });

        if (existingPhone) {
            return res.status(400).json({
                success: false,
                message: "Phone already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({

            name,

            email,

            phone,

            password: hashedPassword,

            role: "admin",

            isVerified: true

        });

        res.status(201).json({

            success: true,

            message: "Admin Created Successfully",

            admin

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
// =======================
// GET PROFILE
// =======================

export const getProfile = async (req, res) => {

    try {

        const user = await User.findById(

            req.user.id

        ).select("-password");


        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }


        res.status(200).json({

            success: true,

            user

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

//

//vendior register
export const vendorRegister=async(req,res)=>{

try{

const{

fullName,

email,

phone,

businessName,

gstNumber,

address,

password

}=req.body;

if(

!fullName||

!email||

!phone||

!businessName||

!address||

!password

){

return res.status(400).json({

success:false,

message:"Please fill all fields"

});

}

const existing=

await User.findOne({

email,
    role: "vendor"

});

if(existing){

return res.status(400).json({

success:false,

message:"Vendor already exists"

});

}

const salt=

await bcrypt.genSalt(10);

const hashed=

await bcrypt.hash(

password,

salt

);

const vendor=

await User.create({

name:fullName,

email,

phone,

businessName,

gstNumber,

address,

password:hashed,

role:"vendor"

});

const token=

generateToken(

vendor._id

);

notifyVendorRegistration({ vendor }).catch(() => {});

res.status(201).json({

success:true,

message:"Vendor Registered",

token,

user:vendor

});

}

catch(err){

res.status(500).json({

success:false,

message:err.message

});

}

};

//vendor login
export const vendorLogin=async(req,res)=>{

try{

const{

email,

password

}=req.body;

if(

!email||

!password

){

return res.status(400).json({

success:false,

message:"Please enter credentials"

});

}

const vendor=

await User.findOne({

email,

role:"vendor"

});

if(!vendor){

return res.status(404).json({

success:false,

message:"Vendor not found"

});

}

const match=

await bcrypt.compare(

password,

vendor.password

);

if(!match){

return res.status(401).json({

success:false,

message:"Invalid Credentials"

});

}

const token=

generateToken(

vendor._id

);

res.json({

success:true,

token,

user:vendor

});

}

catch(err){

res.status(500).json({

success:false,

message:err.message

});

}

};


/* ==========================================================
   CHANGE PASSWORD (AUTHENTICATED USER / VENDOR / ADMIN)
========================================================== */

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Current password and a new password (min 6 characters) are required.",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.password) {
      return res.status(404).json({
        success: false,
        message: "Password update not available for this account.",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update password.",
    });
  }
};
