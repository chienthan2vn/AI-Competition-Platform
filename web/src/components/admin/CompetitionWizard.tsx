import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CompetitionWizard.css';
import { StepBasicInfo } from './wizard/StepBasicInfo';
import { StepGuidelines } from './wizard/StepGuidelines';
import { StepDataset } from './wizard/StepDataset';
import { StepEvaluation } from './wizard/StepEvaluation';
import { StepVisibility } from './wizard/StepVisibility';
import { competitionService } from '../../services/competitionService';

interface WizardStep {
  id: number;
  title: string;
  description: string;
}

const steps: WizardStep[] = [
  { id: 1, title: 'Basic Info', description: 'Title, slug, and timeline' },
  { id: 2, title: 'Guidelines', description: 'Rules and documentation' },
  { id: 3, title: 'Dataset', description: 'Upload competition data' },
  { id: 4, title: 'Evaluation', description: 'Metric script and limits' },
  { id: 5, title: 'Review', description: 'Final check and publish' },
];

export const CompetitionWizard: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [competitionId, setCompetitionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    short_description: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'draft',
    is_private: false,
    dataset: null,
    metricFile: null,
    config: {
       submission_limit: 5
    }
  });

  const handleNext = async (data?: any) => {
    const updatedData = data ? { ...formData, ...data } : formData;
    if (data) setFormData(updatedData);

    try {
      setIsSubmitting(true);
      
      if (currentStep === 1) {
        // Step 1: Create or Update Competition
        if (!competitionId) {
          const res: any = await competitionService.create(updatedData);
          setCompetitionId(res.data.id);
        } else {
          await competitionService.update(competitionId, updatedData);
        }
      } else if (currentStep === 2) {
        // Step 2: Update Guidelines
        if (competitionId) {
          await competitionService.update(competitionId, { description: updatedData.description });
        }
      } else if (currentStep === 3) {
        // Step 3: Upload Dataset
        if (competitionId && updatedData.dataset) {
          // Progress simulation happens in StepDataset component, 
          // here we do the actual upload
          await competitionService.uploadDataset(competitionId, updatedData.dataset);
        }
      } else if (currentStep === 4) {
        // Step 4: Upload Metric and Configuration
        if (competitionId) {
          if (updatedData.metricFile) {
            await competitionService.uploadMetric(competitionId, updatedData.metricFile);
          }
          await competitionService.update(competitionId, { config: updatedData.config });
        }
      } else if (currentStep === 5) {
        // Step 5: Final Visibility check and publish
        if (competitionId) {
          await competitionService.update(competitionId, { status: updatedData.status });
          // alert('Competition Published Successfully!');
          navigate('/admin/competitions');
        }
      }

      // Move to next step if not final
      if (currentStep < steps.length) {
        setCurrentStep((prev) => prev + 1);
      }
    } catch (err: any) {
      alert(`Error: ${err.message || 'Failed to sync with server'}`);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  return (
    <div className="wizard-container max-w-5xl mx-auto py-16 px-6">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent mb-4 tracking-tight">
          Create New Competition
        </h1>
        <p className="text-zinc-500 text-lg">Follow the steps below to set up your contest environment.</p>
      </div>

      {/* Progress Indicator */}
      <div className="flex justify-between mb-16 relative">
        <div className="absolute top-5 left-0 right-0 h-[2px] bg-zinc-800 z-0 mx-8" />
        <div 
          className="absolute top-5 left-0 h-[2px] bg-blue-600 z-0 mx-8 transition-all duration-700 ease-in-out shadow-[0_0_10px_rgba(37,99,235,0.4)]"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />
        
        {steps.map((step) => (
          <div key={step.id} className="relative z-10 flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 border-2 ${
              currentStep > step.id ? 'bg-blue-600 border-blue-600 text-white' :
              currentStep === step.id ? 'bg-zinc-950 border-blue-600 text-blue-500 progress-glow scale-110 shadow-[0_0_20px_rgba(37,99,235,0.2)]' :
              'bg-zinc-950 border-zinc-800 text-zinc-600'
            }`}>
              {currentStep > step.id ? '✓' : step.id}
            </div>
            <div className={`mt-3 text-[10px] font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${
              currentStep === step.id ? 'text-white' : 'text-zinc-600'
            }`}>
              {step.title}
            </div>
          </div>
        ))}
      </div>

      {/* Card Content Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-[100] flex items-center justify-center">
           <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-white font-bold tracking-widest text-sm uppercase">Syncing with server...</p>
           </div>
        </div>
      )}

      {/* Card Content */}
      <div className="glass-card rounded-[2.5rem] p-10 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/5 blur-[100px] pointer-events-none" />
        
        <div className="mb-10 relative">
          <span className="text-blue-500 font-black tracking-widest text-[10px] uppercase mb-2 block animate-pulse">
            Wizard Session / Step 0{currentStep}
          </span>
          <h2 className="text-3xl font-bold text-white mb-2">{steps[currentStep - 1].title}</h2>
          <p className="text-zinc-400 text-sm leading-relaxed">{steps[currentStep - 1].description}</p>
        </div>

        <div className="min-h-[350px] step-transition relative z-10">
          {currentStep === 1 && <StepBasicInfo onNext={handleNext} initialData={formData} />}
          {currentStep === 2 && <StepGuidelines onNext={handleNext} onBack={handleBack} initialData={formData} />}
          {currentStep === 3 && <StepDataset onNext={handleNext} onBack={handleBack} initialData={formData} />}
          {currentStep === 4 && <StepEvaluation onNext={handleNext} onBack={handleBack} initialData={formData} />}
          {currentStep === 5 && <StepVisibility onNext={handleNext} onBack={handleBack} initialData={formData} />}
        </div>
      </div>
    </div>
  );
};
