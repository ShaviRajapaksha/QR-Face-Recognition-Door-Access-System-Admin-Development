import React from 'react';
import logo from "../assets/logo-round.png";
import img1 from "../assets/Our Group/Chathura_Dissanayake.jpg";
import img2 from "../assets/Our Group/Yoosuf_Aathil.jpg";
import img3 from "../assets/Our Group/Shavindu_Rajapaksha.jpg";
import img4 from "../assets/Our Group/Mohamed_Afraar.jpg";
import img5 from "../assets/Our Group/Rashmi_Kavindya.jpeg";
import nodp from "../assets/Our Group/no-dp.jpg";

const AboutUs = () => {

    const items = [
        { 
          img: "https://github.com/chathuradissanayake/SecurePassAI-Developers/blob/main/Developers/Chathura_Dissanayake.jpg?raw=true", 
          text: "Chathura Dissanayake", 
          link: "https://www.linkedin.com/in/chathura-dissanayake/" 
        },
        { 
          img: "https://github.com/chathuradissanayake/SecurePassAI-Developers/blob/main/Developers/Yoosuf_Aathil.jpg?raw=true", 
          text: "Yoosuf Aathil", 
          link: "https://www.linkedin.com/in/yoosuf-aathil/" 
        },
        { 
          img: "https://github.com/chathuradissanayake/SecurePassAI-Developers/blob/main/Developers/Shavindu_Rajapaksha.jpg?raw=true", 
          text: "Shavindu Rajapaksha", 
          link: "http://www.linkedin.com/in/shavindu-rajapaksha-953007223" 
        },
        { 
          img: "https://github.com/chathuradissanayake/SecurePassAI-Developers/blob/main/Developers/Mohamed_Afraar.jpg?raw=true", 
          text: "Mohamed Afraar", 
          link: "https://www.linkedin.com/in/mohamed-afraar/" 
        },
      ];

  return (
    <div className='overflow-auto m-2 [&::-webkit-scrollbar]:w-2
                      [&::-webkit-scrollbar-track]:rounded-full
                      [&::-webkit-scrollbar-track]:bg-gray-100
                      [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb]:bg-gray-300
                      dark:[&::-webkit-scrollbar-track]:bg-slate-800
                      dark:[&::-webkit-scrollbar-thumb]:bg-slate-500'style={{ height: 'calc(100vh - 200px)' }}>
      
      <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-4 ">
              About us
        </h3>
      <div className="flex justify-center mb-6">
          <img
            src={logo} // Replace with your logo's URL
            alt="Logo"
            className="h-40"
          />
        </div>

        <p className="text-gray-600 text-sm mb-6 dark:text-slate-200">
          Welcome to <span className="font-semibold">SecurePass AI</span>,  an innovative room access solution designed to simplify and modernize access management for enterprises and companies. Say goodbye to the hassle of physical keycards. With our system, users can unlock doors using their mobile devices by scanning a QR code and verifying their identity through facial recognition.

As part of SLT’s mission to empower Sri Lankan businesses, SecurePass AI offers an advanced and seamless way to manage access to rooms and facilities, ensuring enhanced security, ease of use, and improved workflows.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mb-3 dark:text-slate-100">Our Mission</h2>
        <p className="text-gray-600 mb-6 text-sm dark:text-slate-200">
        To revolutionize room access management by providing businesses with a hassle-free, efficient, and modern solution that promotes smooth workflows and eliminates the need for physical tools.
        </p>

        <h2 className="text-lg font-semibold text-gray-800 mb-3 dark:text-slate-100">Our Vision</h2>
        <p className="text-gray-600 mb-6 text-sm dark:text-slate-200">
        Our mission is to deliver a secure, user-friendly, and efficient room access system that simplifies access management for enterprises. By integrating QR code and facial recognition technology, we aim to help Sri Lankan businesses enhance workplace security, streamline daily operations, and transition to a more modern and digital approach, reducing the dependence on physical tools.
        </p>

        <h3 className="text-lg font-semibold text-gray-800 mb-3 dark:text-slate-100">Meet Our Team</h3>
        <div className="flex justify-center space-x-4 mt-6">
        {[{ img: img1, name: "Chathura Dissanayake", link: "https://www.linkedin.com/in/chathura-dissanayake/" },
          { img: img2, name: "Yoosuf Aathil", link: "https://www.linkedin.com/in/yoosuf-aathil/" },
          { img: img3, name: "Shavindu Rajapaksha", link: "http://www.linkedin.com/in/shavindu-rajapaksha-953007223" },
          { img: img4, name: "Mohamed Afraar", link: "https://www.linkedin.com/in/mohamed-afraar/" }].map((dev, index) => (
            <div key={index} className="text-center">
              <img src={dev.img} alt={dev.name} className="w-36 h-36 object-cover rounded-md shadow-md" />
              <a href={dev.link} target="_blank" rel="noopener noreferrer" className="mt-2 text-gray-500 hover:underline text-xs">
                {dev.name}
              </a>
            </div>
          ))
        }
      </div>

      {/* Second Row */}
      <div className="flex justify-center space-x-4 mt-6">
        {[{ img: nodp, name: "Malisha Sandeep", link: "https://www.linkedin.com/in/chathura-dissanayake/" },
          { img: nodp, name: "Ravindu Rashmika", link: "https://www.linkedin.com/in/yoosuf-aathil/" },
          { img: img5, name: "Rashmi Kavindya", link: "http://www.linkedin.com/in/shavindu-rajapaksha-953007223" },
          { img: nodp, name: "Supipi Jayas", link: "https://www.linkedin.com/in/mohamed-afraar/" }].map((dev, index) => (
            <div key={index} className="text-center">
              <img src={dev.img} alt={dev.name} className="w-36 h-36 object-cover rounded-md shadow-md" />
              <a href={dev.link} target="_blank" rel="noopener noreferrer" className="mt-2 text-gray-500 hover:underline text-xs">
                {dev.name}
              </a>
            </div>
          ))
        }
      </div>

    </div>
  )
}

export default AboutUs
