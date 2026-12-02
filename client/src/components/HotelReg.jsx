import React from 'react'
import { assets, cities } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { useState } from 'react'
import toast from 'react-hot-toast'
export const HotelReg = () => {
    const {setShowHotelReg,axios,getToken,setIsOwner} = useAppContext();
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');

    const onSubmitHandler =async (e) => {
      try{
        e.preventDefault();
     
        const {data} = await axios.post(`/api/hotels/`, {
          name,
          contact,
          address,
          city
        }, {
          headers: {
            Authorization: `Bearer ${await getToken()}`
          }
        });

        if(data.success){
          
        toast.success(data.message);
        setIsOwner(true);
        setShowHotelReg(false);
        }
        else{
            toast.error(data.message);
        }
      }catch(error){
       toast.error(error.message);
      }
    }

    return (
        <div onClick={()=>setShowHotelReg(false)} className='fixed top-0 bottom-0 left-0 right-0 z-100 flex items-center justify-center bg-black/70'>
            <form onSubmit={onSubmitHandler}  onClick={(e)=>e.stopPropagation()} className='flex bg-white rounded-xl max-w-4xl max-md:mx-2'>
            <img src={assets.regImage} alt="hotel registration" width={686} height={830} fetchPriority="low" loading="lazy" decoding="async" className='w-1/2 rounded-xl hidden md:block object-cover'/>
            <div className='relative flex flex-col items-center md:w-1/2 p-8 md:p-10'>
                <img src={assets.closeIcon} alt="close-icon" className='absolute top-4 right-4 h-4 cursor-pointer' onClick={()=> setShowHotelReg(false)}/>
                <p className='text-2xl font-semibold mt-6'>Register Your Hotel</p>
{/* 
                Hotel Name */}
                <div className='w-full mt-4'>
                    <label htmlFor="name" className='font-medium text-gray-500 '>Hotel Name</label>
                    <input id="name" onChange={(e)=>setName(e.target.value)} value={name} type="text" placeholder='Type Here' className='border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light' required/>
                </div>
{/*                 
                phone number */}

                <div className='w-full mt-4'>
                    <label htmlFor="phone" className='font-medium text-gray-500 '>Phone Number</label>
                    <input id="contact" onChange={(e)=>setContact(e.target.value)} value={contact}  type="text" placeholder='Type Here' className='border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light' required/>
                </div>

                {/*                 
                address */}

                <div className='w-full mt-4'>
                    <label htmlFor="address" className='font-medium text-gray-500 '>Address</label>
                    <input id="address" onChange={(e)=>setAddress(e.target.value)} value={address}  type="text" placeholder='Type Here' className='border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light' required/>
                </div>

                {/* select city dropdown */}
                <div className='w-full mt-4'>
                    <label htmlFor="city" className='font-medium text-gray-500 '>Destination (City)</label>
                    <input
                        list="hotel-reg-cities"
                        onChange={(e)=>setCity(e.target.value)}
                        value={city}
                        id="city"
                        type="text"
                        placeholder='Select or type destination'
                        className='border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light'
                        required
                    />
                    <datalist id="hotel-reg-cities">
                        {cities.map((cityOption) => (
                            <option key={cityOption} value={cityOption} />
                        ))}
                    </datalist>
                </div>
                <button type='submit' className='bg-indigo-500 text-white px-4 py-2 rounded mt-6 hover:bg-indigo-600 transition'>Register</button>
            </div>
            </form>


        </div>
    )
}