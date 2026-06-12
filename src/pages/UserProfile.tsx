import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { motion } from 'framer-motion';

export const UserProfile: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { userProfile, setUserProfile } = useStore();
  const [formData, setFormData] = useState(userProfile);

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setUserProfile({ ...formData, profile_complete: true });
    setActiveTab('dashboard');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6 pb-12">
      <PageHeader 
        title="Your Profile" 
        subtitle="Help NeuroFlow understand your baseline." 
        showScores={false} 
      />

      <div className="max-w-2xl bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-8">
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-6">Personal Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="flex flex-col gap-2">
            <label className="font-sans text-sm font-medium text-[var(--color-text-primary)]">Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="bg-[var(--color-bg-input)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] text-sm rounded-[var(--radius-md)] px-4 py-2.5 font-sans focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)] focus:border-transparent transition-all"
              placeholder="e.g. Rahul"
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="font-sans text-sm font-medium text-[var(--color-text-primary)]">Age</label>
            <input 
              type="number" 
              value={formData.age}
              onChange={(e) => handleChange('age', parseInt(e.target.value) || 0)}
              className="bg-[var(--color-bg-input)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] text-sm rounded-[var(--radius-md)] px-4 py-2.5 font-sans focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)] focus:border-transparent transition-all"
              placeholder="e.g. 28"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Select 
              label="Gender"
              value={formData.gender}
              onChange={(val) => handleChange('gender', val)}
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' }
              ]}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-sans text-sm font-medium text-[var(--color-text-primary)]">City</label>
            <input 
              type="text" 
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className="bg-[var(--color-bg-input)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] text-sm rounded-[var(--radius-md)] px-4 py-2.5 font-sans focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)] focus:border-transparent transition-all"
              placeholder="e.g. Bangalore"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-sans text-sm font-medium text-[var(--color-text-primary)]">Occupation</label>
            <input 
              type="text" 
              value={formData.occupation}
              onChange={(e) => handleChange('occupation', e.target.value)}
              className="bg-[var(--color-bg-input)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] text-sm rounded-[var(--radius-md)] px-4 py-2.5 font-sans focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)] focus:border-transparent transition-all"
              placeholder="e.g. Software Engineer"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Select 
              label="Diet Type"
              value={formData.diet_type}
              onChange={(val) => handleChange('diet_type', val)}
              options={[
                { value: 'Vegetarian', label: 'Vegetarian' },
                { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
                { value: 'Vegan', label: 'Vegan' },
                { value: 'Eggetarian', label: 'Eggetarian' }
              ]}
            />
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-[var(--color-border-light)]">
          <Button onClick={handleSave} size="lg">
            Save Profile
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
