const books = require('../Model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK);
const {GoogleGenerativeAI} = require('@google/generative-ai')

// addbookcontroller

exports.addBookController=async(req,res) =>{
    console.log(" inside add book controller");
    //book details

    const{title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category}=req.body
    const uploadImages = req.files.map(item=>item.filename)
    const sellerMail = req.payload
    console.log(title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail);

    try{
        //find existingbook
       const existingBook =  await books.findOne({title,sellerMail})
        //if existingbook-denied operation
        if(existingBook){
            res.status(409).json("book already exist...operation declined")
        }else{
            //add book to db
            const newBook= await books.create({
                title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail
            })
            res.status(201).json(newBook)
        }
    } catch(err){
        res.status(405).json("error")
    }
    
}


//getHomeBooksController

exports.getHomeBooksController=async(req,res)=>{
    console.log("inside home book");
    const homeBooks=await books.find().sort({_id:-1}).limit(4)
    res.status(200).json(homeBooks)
    
}


//get books pages controller

exports.getBooksPageController=async(req,res)=>{
    console.log(" inside get books page controller");
    const loginUserMail = req.payload
    const searchKey = req.query.search
    const bookPage = await books.find({sellerMail:{$ne:loginUserMail},title:{$regex:searchKey,$options:'i'}})
    res.status(200).json(bookPage)
}

//get userUpload controller

exports.userUploadController = async(req,res) =>{
    console.log("inside get userUpload books controller");
    const loginUserMail = req.payload
    const uploadBooks = await books.find({sellerMail: loginUserMail})
    res.status(200).json(uploadBooks)
    
}

//get userBought books controller

exports.userBoughtController = async(req,res)=>{
    console.log(" inside get userBought books controller");
    const loginUserMail = req.payload
    const userPurchaseBooks = await books.find({buyerMail:loginUserMail})
    res.status(200).json(userPurchaseBooks)
    
}


//removeBooksController

exports.removeBooksController = async(req,res)=>{
    console.log("inside remove Books Controller");
    const {id} = req.params
    const loginUserMail = req.payload
    const removeBooks = await books.findByIdAndDelete({_id:id})
    res.status(200).json(removeBooks)
    
}

//viewBookController

exports.viewBookController = async(req,res)=>{
    console.log("inside view books Controller");
    const{id} = req.params
    const viewBook = await books.findById({_id:id})
    if(viewBook){
        res.status(200).json(viewBook)
    } else{
        res.status(404).json("Book not Found")
    }
    
}


//getAllBooksController


exports.getAllBooksController = async(req,res)=>{
    console.log("inside get All Books Controller");
    const allBooks = await books.find()
    res.status(200).json(allBooks)
    
}


// updateBookStatusController

exports.updateBooksStatusController = async(req,res)=>{
    console.log("Inside update Bookstatus Controller");
    const {id} = req.params
    const updateBooks = await books.findById({_id:id})
    updateBooks.status = "approved"
    await updateBooks.save()
    res.status(200).json(updateBooks)
    
}


//bookPaymentController
exports.bookPaymentController = async(req,res)=>{
    console.log("inside book PaymentController");
    const buyerMail = req.payload
    const {id} = req.params
    const bookDetails = await books.findById({_id:id})
    bookDetails.status= 'sold' 
    bookDetails.buyerMail = buyerMail
     
    
    
    // checkout session

    const line_items=[{
        price_data:{
            currency:'usd' ,
            product_data: {
                name:bookDetails.title,
                // description: `${bookDetails.author},${bookDetails.publisher}`,
                // images: bookDetails.uploadImages,
                // metadata: {
                //     title: bookDetails.title, author: bookDetails.author, price: bookDetails.discountPrice
                // }
            },
            unit_amount:Math.round(bookDetails.discountPrice*100)
        },
        quantity:1
    }]

    const session = await stripe.checkout.sessions.create({
  success_url: 'http://localhost:5173/payment-success',
  cancel_url: 'http://localhost:5173/payment-failed',
  line_items,
  mode: 'payment',
  payment_method_types:['card']
});
session.url && await bookDetails.save()
res.status(200).json({checkOut:session.url})

}

// get book details using gemini api

exports.generateBooksAIController = async(req,res)=>{
    console.log("inside generate BooksAI Controller");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_AI)

    const {title} = req.body

    const model = genAI.getGenerativeModel({
        model:"gemini-3.5-flash"
    })
    
    const result = await model.generateContent(`give me a short abstract of the book ${title}`)
    console.log(result.response);
    const reply = result.response
    res.status(200).json({
        success:true,
        user:title,
        //reply
        content : reply.candidates[0].content.parts[0].text
    } )
    
}