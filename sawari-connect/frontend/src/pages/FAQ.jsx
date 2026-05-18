import { useState } from 'react';
import { HiChevronDown, HiChevronUp } from 'react-icons/hi';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: 'What is Sawari Connect?',
      a: 'Sawari Connect is a local transport contact platform that helps passengers find nearby drivers by route. Passengers can directly call drivers - no booking or payment through the app.'
    },
    {
      q: 'How does it work for passengers?',
      a: 'Simply search by your route or area, browse available drivers with their ratings, and call them directly using the call button. Your phone number stays private.'
    },
    {
      q: 'How do I register as a driver?',
      a: 'Click on "Driver Registration", fill in your details (name, phone, vehicle info, route), and submit. Admin will review and approve your profile.'
    },
    {
      q: 'Is there any booking or payment system?',
      a: 'No. Sawari Connect only helps you find and connect with drivers. All fare negotiations happen directly between you and the driver.'
    },
    {
      q: 'Is my phone number visible to everyone?',
      a: 'If you are a passenger, your number is NEVER visible to anyone. Only driver phone numbers are displayed so passengers can contact them.'
    },
    {
      q: 'How do I rate a driver?',
      a: 'Login as a passenger, visit the driver\'s profile, and submit a rating (1-5 stars) with an optional review. You can rate each driver only once.'
    },
    {
      q: 'What if a driver is fake or spam?',
      a: 'Report the driver. Our admin team reviews reports and can ban fake accounts. We approve every driver manually before they appear in search.'
    },
    {
      q: 'Is the service free?',
      a: 'Yes! Sawari Connect is completely free for both passengers and drivers.'
    },
    {
      q: 'Which areas are covered?',
      a: 'Currently we focus on Srinagar and nearby areas including Lal Chowk, Hazratbal, Bemina, Soura, Airport, Ganderbal, and more. We are expanding!'
    },
    {
      q: 'How long does driver approval take?',
      a: 'Usually within 24 hours. Make sure your details are accurate for faster approval.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Everything you need to know about Sawari Connect
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="font-medium text-gray-900 dark:text-white pr-4">{faq.q}</span>
                {openIndex === index ? (
                  <HiChevronUp className="text-xl text-primary-600 flex-shrink-0" />
                ) : (
                  <HiChevronDown className="text-xl text-gray-400 flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-5 pb-5 text-gray-600 dark:text-gray-400 animate-slide-down">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
