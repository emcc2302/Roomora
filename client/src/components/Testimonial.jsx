import React from 'react'
import Title from './Title'
import { assets, testimonials } from '../assets/assets'
import StarRating from './StarRating'

const Testimonial = () => {
  return (
    <div>
        <Title title="What Our Customers Say" subTitle="Discover why discerning travelers trust us for their exclusive and luxurious experiences around the wrold" />

          <div className="flex flex-wrap items-center gap-6 mt-20 justify-center">
                {testimonials.map((testimonial,index) => (
                    <div key={testimonial.id || index} className="bg-white p-6 rounded-xl shadow ">
                        <div className="flex items-center gap-3">
                            <img className="w-12 h-12 rounded-full object-cover" src={testimonial.image} alt={testimonial.name} width={48} height={48} loading="lazy" decoding="async" />
                            <div>
                                <p className="font-playfair text-xl">{testimonial.name}</p>
                                <p className="text-gray-500">{testimonial.address}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 mt-4">
                           <StarRating/>
                        </div>
                        <p className="text-gray-500 max-w-90 mt-4">"{testimonial.review}"</p>
                    </div>
                ))}
            </div>

    </div>
  )
}

export default Testimonial
