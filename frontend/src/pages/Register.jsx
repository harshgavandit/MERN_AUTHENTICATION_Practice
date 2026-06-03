import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import axios from "axios";
import { serverUrl } from "../main.jsx";




const Register = () => {

const cardRef = useRef(null)

const[name,setName] = useState("")
const [email,setEmail] = useState("")
const [password,setPassword] = useState("")
const [showPass,setShowPass] = useState(false)
const [btnLoading,setBtnLoading] = useState(false)


const [tilt,setTilt] = useState({x:0,y:0})
const [glow,setGlow] = useState({x:0,y:0})

const handleMove = (e)=>{
const rect = cardRef.current.getBoundingClientRect()

const x = e.clientX - rect.left
const y = e.clientY - rect.top

const centerX = rect.width/2
const centerY = rect.height/2

setTilt({
x:-(y-centerY)/18,
y:(x-centerX)/18
})

setGlow({
x:e.clientX,
y:e.clientY
})
}

const resetTilt = ()=> setTilt({x:0,y:0})

const submitHandler=async (e)=>{
    setBtnLoading(true);
e.preventDefault()
try{
    const{data} = await axios.post(`${serverUrl}/api/v1/register`, { name, email, password }, { withCredentials: true })
    toast.success(data.message);
    setName("");
    setEmail("");
    setPassword("");
} 
catch (error) {
   toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
}
finally{
    setBtnLoading(false);
}
};

return(

<section
onMouseMove={handleMove}
className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black"
>

{/* Aurora Background */}
<div className="absolute inset-0 aurora"></div>

{/* Mouse Glow */}
<div
className="pointer-events-none fixed w-96 h-96 rounded-full blur-3xl opacity-40"
style={{
background:"radial-gradient(circle,rgba(99,102,241,.6),transparent 70%)",
left: glow.x-200,
top: glow.y-200
}}
></div>

{/* Floating Blobs */}
<div className="blob left"></div>
<div className="blob right"></div>

{/* Particles */}
<div className="particles">
{[...Array(40)].map((_,i)=>
<span key={i}></span>
)}
</div>

<div style={{perspective:1500}}>

<motion.div
ref={cardRef}
onMouseLeave={resetTilt}
initial={{opacity:0,y:40}}
animate={{opacity:1,y:0}}
className="relative w-[420px]"
>

{/* Gradient Border */}
<div className="gradient-border">

<div
className="glass-card"
style={{
transform:`rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
}}
>

<h1 className="title">Welcome Back</h1>

<form onSubmit={submitHandler}>

<div className="input-group">
<label>Name</label>
<input
type="text"
value={name}
onChange={(e)=>setName(e.target.value)}
placeholder="Your Name"
/>
</div>


{/* Email */}
<div className="input-group">
<label>Email</label>
<input
type="email"
value={email}
onChange={(e)=>setEmail(e.target.value)}
placeholder="you@example.com"
/>
</div>

{/* Password */}
<div className="input-group">

<label>Password</label>

<input
type={showPass?"text":"password"}
value={password}
onChange={(e)=>setPassword(e.target.value)}
placeholder="••••••••"
 />
<button
 type="button"
 className="eye"
 onClick={()=>setShowPass(!showPass)}
>
 {showPass?"Hide":"Show"}
</button>
</div>

{/* Magnetic Button */}

<motion.button
  type="submit"
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="verifyOtp-btn login-btn"
  disabled={btnLoading}
>
  {btnLoading ? "Signing in..." : "Sign In"}
</motion.button>

<div className="divider">
<span></span> OR <span></span>
</div>

<button className="google-btn">
Continue with Google
</button>

<p className="register">
 have an account? <Link to="/login">Login</Link>
</p>

</form>

</div>
</div>

</motion.div>

</div>

<style>{`

/* Aurora Background */

.aurora{
background:
radial-gradient(circle at 20% 20%,#6366f1 0%,transparent 50%),
radial-gradient(circle at 80% 30%,#9333ea 0%,transparent 50%),
radial-gradient(circle at 40% 80%,#06b6d4 0%,transparent 50%);
filter: blur(120px);
animation:auroraMove 12s infinite alternate;
}

@keyframes auroraMove{
0%{transform:scale(1) translateY(0)}
100%{transform:scale(1.2) translateY(-50px)}
}

/* Glass Card */

.glass-card{
padding:40px;
border-radius:20px;
background:rgba(255,255,255,0.05);
backdrop-filter:blur(20px);
border:1px solid rgba(255,255,255,0.15);
box-shadow:0 40px 80px rgba(0,0,0,0.5);
transition:transform .15s ease;
}

/* Gradient Border */

.gradient-border{
padding:2px;
border-radius:22px;
background:linear-gradient(135deg,#6366f1,#ec4899,#06b6d4);
}

/* Title */

.title{
color:white;
font-size:28px;
margin-bottom:25px;
font-weight:600;
}

/* Inputs */

.input-group{
margin-bottom:18px;
position:relative;
}

.input-group label{
color:#ddd;
font-size:14px;
}

.input-group input{
width:100%;
margin-top:6px;
padding:12px;
border-radius:10px;
background:rgba(255,255,255,.08);
border:1px solid rgba(255,255,255,.2);
color:white;
outline:none;
transition:.3s;
}

.input-group input:focus{
border-color:#6366f1;
box-shadow:0 0 10px #6366f1;
}

.eye{
position:absolute;
right:10px;
top:35px;
font-size:12px;
color:#ddd;
}

/* Buttons */

.login-btn{
width:100%;
margin-top:10px;
padding:12px;
border-radius:12px;
border:none;
background:linear-gradient(135deg,#6366f1,#ec4899);
color:white;
font-weight:600;
cursor:pointer;
}

.google-btn{
margin-top:15px;
width:100%;
padding:10px;
border-radius:10px;
background:rgba(255,255,255,.1);
border:1px solid rgba(255,255,255,.2);
color:white;
}

/* Divider */

.divider{
margin-top:20px;
text-align:center;
color:#bbb;
font-size:12px;
}

.divider span{
display:inline-block;
width:40%;
height:1px;
background:#555;
margin:0 5px;
}

/* Register */

.register{
margin-top:20px;
font-size:14px;
text-align:center;
color:#ccc;
}

.register a{
color:white;
text-decoration:underline;
}

/* Blobs */

.blob{
position:absolute;
width:400px;
height:400px;
filter:blur(120px);
opacity:.3;
animation:float 6s infinite;
}

.blob.left{
background:#6366f1;
left:-150px;
top:-100px;
}

.blob.right{
background:#ec4899;
right:-120px;
bottom:-100px;
}

@keyframes float{
0%{transform:translateY(0)}
50%{transform:translateY(-40px)}
100%{transform:translateY(0)}
}

/* Particles */

.particles span{
position:absolute;
width:2px;
height:2px;
background:white;
opacity:.6;
animation:particle 6s linear infinite;
}

@keyframes particle{
0%{transform:translateY(100vh)}
100%{transform:translateY(-10vh)}
}

`}</style>

</section>

)

}

export default Register;