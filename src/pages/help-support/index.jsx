import React, { useState } from 'react';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';

const HelpSupport = () => {
  const [expandedFaq, setExpandedFaq] = useState(null);



  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Help & Support' }
  ];

  const faqItems = [
    {
      question: 'How do I add a new student to the system?',
      answer: 'To add a new student, navigate to the Students page and click on the "Add New Student" button. Fill in the required information in the form and click "Save" to add the student to the system.'
    },
    {
      question: 'How can I generate reports?',
      answer: 'You can generate reports by navigating to the Reports page. Select the type of report you want to generate, specify the parameters, and click on "Generate Report". You can then download the report in various formats such as PDF, Excel, or CSV.'
    },
    {
      question: 'How do I assign a room to a student?',
      answer: 'To assign a room to a student, go to the student\'s profile page by clicking on their name in the Students list. Then, click on "Edit" and navigate to the "Hostel Assignment" section. Select the hostel block, room number, and bed number, then save the changes.'
    },
    {
      question: 'How can I track maintenance requests?',
      answer: 'Maintenance requests can be tracked in the Maintenance section of the dashboard. You can view all pending and completed maintenance requests, assign them to staff members, and update their status as they progress.'
    },
    {
      question: 'How do I update student information?',
      answer: 'To update student information, find the student in the Students list and click on their name to view their profile. Then click on the "Edit" button. Make the necessary changes and click "Save" to update the information.'
    },
    {
      question: 'Can I export student data?',
      answer: 'Yes, you can export student data by going to the Students page and clicking on the "Export" button. You can choose to export all students or filter the list before exporting. The data can be exported in formats such as Excel, CSV, or PDF.'
    },
    {
      question: 'How do I manage room allocations?',
      answer: 'Room allocations can be managed from the Hostel Management section. You can view the occupancy status of each room, assign or reassign students to rooms, and mark rooms as under maintenance if needed.'
    },
    {
      question: 'How can I reset my password?',
      answer: 'To reset your password, click on your profile picture in the top-right corner and select "Profile Settings". Then click on "Change Password" and follow the instructions to set a new password.'
    }
  ];



  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <h1 className="text-2xl font-bold text-foreground mt-6 mb-4">Help & Support</h1>
          <p className="text-muted-foreground mb-8">Find answers to common questions about using the system.</p>
          
          {/* FAQ Section */}
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
                <div className="p-6">
                  <h2 className="text-lg font-medium text-foreground mb-4">Frequently Asked Questions</h2>
                  
                  <div className="space-y-3">
                    {faqItems.map((faq, index) => (
                      <div key={index} className="border border-border rounded-md overflow-hidden">
                        <button
                          className="w-full flex justify-between items-center p-4 text-left focus:outline-none focus:ring-2 focus:ring-primary/50"
                          onClick={() => toggleFaq(index)}
                        >
                          <span className="font-medium text-foreground">{faq.question}</span>
                          <Icon 
                            name={expandedFaq === index ? 'ChevronUp' : 'ChevronDown'} 
                            size={18} 
                            className="text-muted-foreground"
                          />
                        </button>
                        
                        {expandedFaq === index && (
                          <div className="p-4 bg-muted border-t border-border">
                            <p className="text-muted-foreground">{faq.answer}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
};

export default HelpSupport;