const express = require('express')
const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const router = express.Router()

router.post('/register', async (req, res) => {
    const { username, password } = req.body


    const isUser = await userModel.findOne({
        username, password
    })
    if (isUser) {
        return res.status(401).json({
            message: "username already exist"
        })
    }
    const user = await userModel.create({
        username, password
    })
    const token = jwt.sign({
        id: user._id
    }, process.env.JWT_SECRET)
    res.cookie("token", token)
    res.status(201).json({
        message: "user registered sucessfully",
        user,
    })
})

router.post('/login', async (req, res) => {
    const { username, password } = req.body

    const User = await userModel.findOne({
        username: username
    })
    if (!User) {
        return res.status(401).json({
            message: "user account not found [invalid username]"
        })
    }

    const isPasswordValid = password == User.password
    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid password"
        }) 
    }
    const token = jwt.sign({
        id: User._id
    },process.env.JWT_SECRET)
    res.cookie("token",token,{
        expires:new Date(Date.now()+1000 *60*60*24*7)
    })
    res.status(200).json({
        message: 'user Loggedin successfully'
    })
})

router.get("/user", async (req, res) => {
    const { token } = req.cookies
if (!token) {
        return res.status(401).json({
            message: "Unauthorised - No token provided"
        })
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        const user = await userModel.findOne({
            _id: decode.id
        }).select("-password")
        res.status(200).json({
            message: "user data fetched successfully",
            user
        })

    }
    catch (err) {
        return res.status(401).json({
            message: "Unauthorised - Invalid token"
        })
    }

})
router.get("/logout",(req,res)=>{ 
    res.clearCookie("token")
    res.status(200).json({
        message:"user logged out successfully"
    })
})
module.exports = router