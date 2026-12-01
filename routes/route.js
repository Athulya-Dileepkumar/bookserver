const express = require('express')
const userController = require("../Controller/userController")
const authMiddleware = require("../middleware/authMiddleware")
const multerMiddleware = require("../middleware/multerMiddleware")
const router = new express.Router()
const booksController = require("../Controller/booksController")
const adminMiddleware = require('../middleware/adminMiddleware')

//unauthorized users

//register

router.post('/register',userController.registerController)

//login

router.post('/login',userController.logincontroller)

//google-login

router.post('/google-login',userController.goolgeLoginController)

//get-home-books

router.get('/home-books',booksController.getHomeBooksController)



//Authorized users


//edit-user
router.put('/edit-user/:id',authMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//add books
router.post('/books',authMiddleware,multerMiddleware.array('uploadImages',3),booksController.addBookController)

//book-page
router.get('/all-books',authMiddleware,booksController.getBooksPageController)

//user-books
router.get('/user-books',authMiddleware,booksController.userUploadController)


//purchased-books
router.get('/bought-books',authMiddleware,booksController.userBoughtController)

//remove- books
router.delete('/books/:id',authMiddleware,booksController.removeBooksController)

//view-book
router.get('/view-books/:id',authMiddleware,booksController.viewBookController)

//buy-book

router.put('/books/:id/buy',authMiddleware,booksController.bookPaymentController)

//book-ai

router.post('/books-ai',authMiddleware,booksController.generateBooksAIController)


//authorized admin

//update admin
router.put('/profile/:id',adminMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//all-books
router.get('/books-list',adminMiddleware,booksController.getAllBooksController)

//all-books
router.get('/users-list',adminMiddleware,userController.getAllUsersController)

//update-status

router.put('/status/:id',adminMiddleware,booksController.updateBooksStatusController)

module.exports=router