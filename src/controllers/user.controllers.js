import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser= asyncHandler( async (req,res)=>{
   //get user details from frontend
   const {fullName, email, userName, password} =req.body


   //validation -not empty
//    if(fullName === ""){
//     throw new ApiError(400, "fullName is required")
//    }
    
    if(
        [fullName,email,userName,password].some((field)=> field?.trim()==="")
    ){
        
            throw new ApiError(400,"All fields are required")
    }

   //check if user already exist : username, email
    const existedUser= User.findOne({
        $or: [{ userName }  ,{ email }]
    })

    if(existedUser){
        throw new ApiError(409,"User with email and usrname is existed")
    }
    
   // check for images, check for avatar
       // multer gives us req.files
    const avatarLocalPath= req.files?.avatar[0]?.path
    const coverImageLocalPath= req.files?.coverImage[0]?.path
    
      // checking whether avatar local path is present or not
    if(!avatarLocalPath){
        throw new ApiError(400,"Avatar file is required")
    }

   // upload them to cloudinary, check whether avatar is uploaded on cloudinary or not
    const avatar= await uploadOnCloudinary(avatarLocalPath)
    const coverImage=await uploadOnCloudinary(coverImageLocalPath)
        //checking whtether avatar file is uploaded succesfully
            if(!avatar){
                 throw new ApiError(400,"Avatar file is required")
            }

   // create user object - creation entry in db
    const user= await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        userName: userName.toLowerCase()
    })
          //checking whether user object created successfully or not
          //remove password and refresh token field from response
          
          const createdUser= await User.findById(user._id).select(
            "-password -refreshToken" // all the data of the selected user will be given expect these fields 
          )
          if(!createdUser){
            throw new ApiError(500,"something went wrong while resgistering user")
          }
   
   //return the response
    return res.status(201).json(
        new ApiResponse(200,createdUser,"User registered successfully")
    )
})

export {
    registerUser,
}