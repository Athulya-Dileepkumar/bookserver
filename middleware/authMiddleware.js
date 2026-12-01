const jwt = require('jsonwebtoken')

const authMiddleware = (req,res,next) => {
     console.log("inside auth middleware");
     const token = req.headers['authorization'].split(' ')[1]
     console.log(token);

    if(token){
     try{
          const jwtResponse = jwt.verify(token,process.env.jwtSecret)
          console.log(jwtResponse);
          req.payload=jwtResponse.userMail
          console.log(req.payload);
          
           next()
     } catch(err){
          res.status(401).json("invalid token",err)
     }
    }else{
     res.status(401).json("Authorization Failed")
    }
    
     
}

module.exports = authMiddleware