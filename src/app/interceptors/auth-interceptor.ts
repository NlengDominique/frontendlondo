import { HttpInterceptorFn } from "@angular/common/http";

export const AuthInterceptor:HttpInterceptorFn = (req,next) => {
  const token = localStorage.getItem('token')
  if (req.url.includes('cloudinary.com')) {
    return next(req); 
  }
  let requestToSend = req
     if (token) {
        const headers = req.headers.set('Authorization', 'Bearer ' + token);
        requestToSend = req.clone({ headers: headers });
    }
  
  return next(requestToSend)
}