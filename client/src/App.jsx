import React from 'react'
import Navbar from './components/Navbar.jsx'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Footer from './components/Footer.jsx'
import AllRooms from './pages/AllRooms.jsx'
import RoomDetails from './pages/RoomDetails.jsx'
import MyBookings from './pages/MyBookings.jsx'
import { HotelReg } from './components/HotelReg.jsx'
import Layout from './pages/hotelOwner/Layout.jsx'
import Dashboard from './pages/hotelOwner/Dashboard.jsx'
import ListRoom from './pages/hotelOwner/ListRoom.jsx'
import AddRoom from './pages/hotelOwner/AddRoom.jsx'
import EditHotel from './pages/hotelOwner/EditHotel.jsx'
import {Toaster} from 'react-hot-toast';
import { useAppContext } from './context/AppContext.jsx'
import Loader from './components/Loader.jsx'

const App = () => {

const isOwnerPath =useLocation().pathname.includes('owner'); // it will remove navbar from owner path
const {showHotelReg} = useAppContext(); // it will show hotel registration form only on add-room path
  return (
    <div>
      <Toaster />
      {!isOwnerPath && <Navbar/>}
     {showHotelReg && <HotelReg/>}
    <div className='min-h-[70vh]'>
      <Routes>
        <Route path='/' element ={<Home/>}/>
         <Route path='/rooms' element ={<AllRooms/>}/>
         <Route path='/rooms/:id' element ={<RoomDetails/>}/>
         <Route path='/my-bookings' element ={<MyBookings/>}/>
         <Route path='/loader/:nextUrl' element ={<Loader/>}/>

         <Route path='/owner' element ={<Layout/>}>
         <Route index element ={<Dashboard/>}/>
         <Route path='add-room' element ={<AddRoom/>}/>
         <Route path='list-room' element ={<ListRoom/>}/>
         <Route path='hotel' element ={<EditHotel/>}/>
         </Route>


      </Routes>

    </div>
     <Footer/>
  

    </div>
  )
}

export default App
