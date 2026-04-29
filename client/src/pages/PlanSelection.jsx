import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PlanSelection = () => {
  const [selectedPlan, setSelectedPlan] = useState('Premium');
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';

  const plans = [
    {
      id: 'Mobile',
      price: 149,
      quality: 'Fair',
      resolution: '480p',
      devices: 'Mobile phone, tablet',
      color: 'from-blue-600 to-blue-400'
    },
    {
      id: 'Basic',
      price: 199,
      quality: 'Good',
      resolution: '720p',
      devices: 'TV, computer, mobile phone, tablet',
      color: 'from-purple-600 to-indigo-600'
    },
    {
      id: 'Standard',
      price: 499,
      quality: 'Great',
      resolution: '1080p',
      devices: 'TV, computer, mobile phone, tablet',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'Premium',
      price: 649,
      quality: 'Best',
      resolution: '4K + HDR',
      devices: 'TV, computer, mobile phone, tablet',
      color: 'from-[#e50914] to-red-600'
    }
  ];

  const handleNext = () => {
    const plan = plans.find(p => p.id === selectedPlan);
    navigate('/payment', { state: { email, plan } });
  };

  return (
    <div className="min-h-screen bg-white text-[#333] pt-24 pb-12 px-4 md:px-12 font-sans">
      <div className="max-w-[1000px] mx-auto">
        <div className="mb-8">
          <p className="text-sm font-medium mb-1">STEP 1 OF 3</p>
          <h1 className="text-3xl font-bold text-black">Choose the plan that's right for you</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`border rounded-xl cursor-pointer transition-all duration-300 flex flex-col h-full ${selectedPlan === plan.id ? 'border-gray-800 shadow-xl scale-105 relative z-10' : 'border-gray-300 hover:border-gray-400'}`}
            >
              {selectedPlan === plan.id && plan.id === 'Basic' && (
                <div className="absolute -top-3 left-0 right-0 text-center">
                  <span className="bg-purple-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">Most Popular</span>
                </div>
              )}
              
              <div className={`p-4 rounded-t-xl bg-gradient-to-br ${plan.color} text-white min-h-[120px] relative`}>
                <h3 className="text-xl font-bold">{plan.id}</h3>
                <p className="font-semibold text-sm opacity-90">{plan.resolution}</p>
                {selectedPlan === plan.id && (
                  <div className="absolute bottom-4 right-4 bg-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
                    <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                )}
              </div>
              
              <div className="p-5 flex-1 flex flex-col gap-6 text-[15px]">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Monthly price</p>
                  <p className="font-bold text-lg text-gray-800">₹{plan.price}</p>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-gray-500 text-sm font-medium mb-1">Video and sound quality</p>
                  <p className="font-medium text-gray-800">{plan.quality}</p>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-gray-500 text-sm font-medium mb-1">Resolution</p>
                  <p className="font-medium text-gray-800">{plan.resolution}</p>
                </div>
                <div className="border-t border-gray-200 pt-4 pb-4">
                  <p className="text-gray-500 text-sm font-medium mb-1">Supported devices</p>
                  <p className="font-medium text-gray-800">{plan.devices}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-500 mb-8 max-w-3xl">
          HD (720p), Full HD (1080p), Ultra HD (4K) and HDR availability subject to your internet service and device capabilities. Not all content is available in all resolutions. See our Terms of Use for more details.<br/><br/>
          Only people who live with you may use your account. Watch on 4 different devices at the same time with Premium, 2 with Standard, and 1 with Basic and Mobile.
        </p>

        <div className="flex justify-center">
          <button 
            onClick={handleNext}
            className="w-full md:w-[400px] bg-[#e50914] text-white font-medium text-xl md:text-2xl py-4 md:py-5 rounded hover:bg-red-700 transition duration-200 shadow-md"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlanSelection;
