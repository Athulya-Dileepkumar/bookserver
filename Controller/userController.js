const users = require("../Model/userModel")
const bCrypt = require("bcrypt")
const jwt = require('jsonwebtoken')


//register
exports.registerController = async(req,res) => {

    console.log("Inside registerController");
    const {username,email,password} = req.body
    
    try{
        //find user in db
        const existingUser = await users.findOne({email})
        if(existingUser){
            res.status(400).json("User already exist...Please Login")
        }
        else{
            let encryptedPassword = await bCrypt.hash(password, 10)
            //creating new user in mongodb
            const newUser = await users.create({
                username,email,password: encryptedPassword
            })
            //status for successfully created
            res.status(201).json(newUser)
        }
    }
    catch(err){
        res.status(405 ).json("error")
    }
    
}

//logincontroller


exports.logincontroller = async(req,res) =>{
    console.log("inside loginController");
    const { email, password} = req.body
    try{
        //find user in db
        const existingUser = await users.findOne({email})
        console.log(existingUser);
        
        if(existingUser){
            const isPasswordMatch = await bCrypt.compare(password, existingUser.password)
            // console.log(isPasswordMatch);
            
            if(isPasswordMatch){
                const token = jwt.sign({userMail: email, role: existingUser.role}, process.env.jwtSecret)
                res.status(200).json({user: existingUser, token})
            }else{
                res.status(409).json("invaild password")
            }
        } else {
            res.status(409).json("invaild email")
        }
    } catch (err){
        res.status(405).json("error")
    }
} 


// googleLoginController

exports.goolgeLoginController=async(req,res)=>{
    console.log("nside google login");
    const {email,username,password,picture}=req.body

    try{
         const existingUser = await users.findOne({email})
         if(existingUser){
            const token = jwt.sign({ userMail:email,role: existingUser.role}, process.env.jwtSecret)
            res.status(200).json({user: existingUser, token})
         }else{
            let encryptedPassword = await bCrypt.hash(password, 10)
            const newUser = await users.create({
                username, email, password: encryptedPassword, profilePic:picture
            })
            const token = jwt.sign({ userMail: email, role: existingUser.role},process.env.jwtSecret)
            res.status(201).json({newUser,token})
         }
    } catch(err){
        res.status(405).json("error")
    }
}

// editUserController user/admin

exports.editUserController=async(req,res)=>{
    console.log("inside edit user controller");

    const {id}=req.params
    const email = req.payload
    const {username, password, profilePic, bio, role } = req.body
    let encryptedPassword = await bCrypt.hash(password, 10) 
    const updatedPicture = req.file? req.file.filename : profilePic
    try {
        const updatedUser = await users.findByIdAndUpdate({_id:id},{
            username,email, password: encryptedPassword, profilePic: updatedPicture, bio, role
        },{ new : true} )
        res.status(200).json(updatedUser)
    } catch(err){
             res.status(405).json("error")
    }
    
    res.status(200).json("request received")
    
}



//getAllUsersController 

exports.getAllUsersController = async(req,res)=>{
    console.log("inside get AllUsers Controller");

    const allUsers = await users.find({role:{$ne:'admin'}})
     res.status(200).json(allUsers)    
}