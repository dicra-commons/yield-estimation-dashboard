import React from "react";
import img from "../../assets/images/common/contact-us.jpg";

const Contact: React.FC = () => {
  return (
    <div className="flex justify-center items-center">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-7/12 flex items-center justify-center">
         <img
                src={img}
                alt="Contact"
                className="w-full h-full object-cover opacity-80"
            />
        </div>
        <div className="md:w-5/12 p-6 md:p-8 flex flex-col justify-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-gray-800">
            Contact Us          
            </h2>
          <p className="text-gray-600 mb-6">
            Let’s start journey with us
          </p>

          <div className="flex flex-col gap-4 mb-6">
            <input
              type="text"
              placeholder="Full name"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <textarea
              placeholder="Your message"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none h-32"
            />
          </div>
          <button className="w-full py-3 font-semibold rounded-lg hover:bg-[#F2E4D9] hover:text-black text-white h-[50px] px-6 bg-[#C47B55] hc:bg-[#AB613B] transition">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Contact;
