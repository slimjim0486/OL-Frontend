import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { profileAPI } from '../../services/api/profileAPI';
import './ChildModal.css';

const AVATARS = [
  { id: 'avatar_1', name: 'Cool Cat', emoji: '🐱' },
  { id: 'avatar_2', name: 'Happy Dog', emoji: '🐶' },
  { id: 'avatar_3', name: 'Smart Owl', emoji: '🦉' },
  { id: 'avatar_4', name: 'Brave Lion', emoji: '🦁' },
  { id: 'avatar_5', name: 'Friendly Panda', emoji: '🐼' },
  { id: 'avatar_6', name: 'Curious Bunny', emoji: '🐰' },
  { id: 'avatar_7', name: 'Playful Penguin', emoji: '🐧' },
  { id: 'avatar_8', name: 'Mighty Elephant', emoji: '🐘' },
];

const GRADES = [
  { value: 0, label: 'Pre-K' },
  { value: 1, label: 'Grade 1' },
  { value: 2, label: 'Grade 2' },
  { value: 3, label: 'Grade 3' },
  { value: 4, label: 'Grade 4' },
  { value: 5, label: 'Grade 5' },
  { value: 6, label: 'Grade 6' },
  { value: 7, label: 'Grade 7' },
  { value: 8, label: 'Grade 8' },
  { value: 9, label: 'Grade 9' },
];

const LEARNING_STYLES = [
  { value: 'visual', label: 'Visual', icon: '👁️', description: 'Pictures and diagrams' },
  { value: 'auditory', label: 'Auditory', icon: '👂', description: 'Listening and discussion' },
  { value: 'kinesthetic', label: 'Hands-on', icon: '✋', description: 'Activities and practice' },
];

const CURRICULA = [
  { value: 'american', label: 'American (Common Core)' },
  { value: 'british', label: 'British (IGCSE)' },
  { value: 'indian', label: 'Indian (CBSE/ICSE)' },
  { value: 'ib', label: 'International Baccalaureate' },
];

const AddChildModal = ({ onClose, onSuccess }) => {
  const { t } = useTranslation('parent');
  const { addChildProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    displayName: '',
    age: '',
    grade: '',
    avatarId: 'avatar_1',
    learningStyle: 'visual',
    curriculumType: 'american',
    pin: '',
    confirmPin: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};

    if (!formData.displayName.trim()) {
      newErrors.displayName = t('addChild.errors.nameRequired');
    } else if (formData.displayName.length > 50) {
      newErrors.displayName = t('addChild.errors.nameTooLong');
    }

    if (!formData.age) {
      newErrors.age = t('addChild.errors.ageRequired');
    } else {
      const age = parseInt(formData.age);
      if (age < 4 || age > 14) {
        newErrors.age = t('addChild.errors.ageRange');
      }
    }

    if (formData.grade === '') {
      newErrors.grade = t('addChild.errors.gradeRequired');
    }

    if (!formData.pin) {
      newErrors.pin = t('addChild.errors.pinRequired');
    } else if (!/^\d{4}$/.test(formData.pin)) {
      newErrors.pin = t('addChild.errors.pinFormat');
    }

    if (formData.pin !== formData.confirmPin) {
      newErrors.confirmPin = t('addChild.errors.pinMismatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrors({});

    try {
      const profileData = {
        displayName: formData.displayName.trim(),
        age: parseInt(formData.age),
        grade: parseInt(formData.grade),
        avatarId: formData.avatarId,
        learningStyle: formData.learningStyle,
        curriculumType: formData.curriculumType,
        language: 'en',
        pin: formData.pin,
      };

      const response = await profileAPI.createProfile(profileData);

      if (response.success && response.data) {
        addChildProfile(response.data);
        onSuccess?.();
      }
    } catch (err) {
      setErrors({ submit: err.message || t('addChild.errors.createFailed') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePinInput = (index, value, field) => {
    const cleanValue = value.replace(/\D/g, '');
    if (cleanValue.length <= 1) {
      const currentPin = formData[field].split('');
      currentPin[index] = cleanValue;
      setFormData(prev => ({ ...prev, [field]: currentPin.join('') }));

      if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: '' }));
      }

      // Auto-focus next input
      if (cleanValue && index < 3) {
        const nextInput = document.querySelector(`[data-pin="${field}-${index + 1}"]`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handlePinKeyDown = (e, index, field) => {
    if (e.key === 'Backspace' && !formData[field][index] && index > 0) {
      const prevInput = document.querySelector(`[data-pin="${field}-${index - 1}"]`);
      if (prevInput) prevInput.focus();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="modal-header">
          <h2>
            {step === 1 && t('addChild.titleStep1')}
            {step === 2 && t('addChild.titleStep2')}
            {step === 3 && t('addChild.titleStep3')}
          </h2>
          <p className="modal-subtitle">
            {step === 1 && t('addChild.subtitleStep1')}
            {step === 2 && t('addChild.subtitleStep2')}
            {step === 3 && t('addChild.subtitleStep3')}
          </p>
        </div>

        {/* Progress dots */}
        <div className="step-progress">
          <div className={`step-dot ${step >= 1 ? 'active' : ''}`}>1</div>
          <div className="step-line" />
          <div className={`step-dot ${step >= 2 ? 'active' : ''}`}>2</div>
          <div className="step-line" />
          <div className={`step-dot ${step >= 3 ? 'active' : ''}`}>3</div>
        </div>

        {errors.submit && <div className="modal-error">{errors.submit}</div>}

        <div className="modal-body">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="form-step">
              <div className="form-group">
                <label>{t('addChild.name')}</label>
                <input
                  type="text"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleChange}
                  placeholder={t('addChild.namePlaceholder')}
                  className={errors.displayName ? 'error' : ''}
                />
                {errors.displayName && <span className="field-error">{errors.displayName}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t('addChild.age')}</label>
                  <select
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className={errors.age ? 'error' : ''}
                  >
                    <option value="">{t('addChild.selectAge')}</option>
                    {[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(age => (
                      <option key={age} value={age}>{t('addChild.yearsOld', { age })}</option>
                    ))}
                  </select>
                  {errors.age && <span className="field-error">{errors.age}</span>}
                </div>

                <div className="form-group">
                  <label>{t('addChild.grade')}</label>
                  <select
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    className={errors.grade ? 'error' : ''}
                  >
                    <option value="">{t('addChild.selectGrade')}</option>
                    {GRADES.map(g => (
                      <option key={g.value} value={g.value}>
                        {g.value === 0 ? t('addChild.gradePreK') : t('addChild.gradeLevel', { level: g.value })}
                      </option>
                    ))}
                  </select>
                  {errors.grade && <span className="field-error">{errors.grade}</span>}
                </div>
              </div>

              <div className="form-group">
                <label>{t('addChild.curriculum')}</label>
                <select
                  name="curriculumType"
                  value={formData.curriculumType}
                  onChange={handleChange}
                >
                  {CURRICULA.map(c => (
                    <option key={c.value} value={c.value}>{t(`addChild.curricula.${c.value}`)}</option>
                  ))}
                </select>
              </div>

              <div className="pin-section">
                <label>{t('addChild.pin')}</label>
                <p className="pin-hint">{t('addChild.pinHint')}</p>
                <div className="pin-row">
                  <div className="pin-group">
                    <span className="pin-label">{t('addChild.createPin')}</span>
                    <div className={`pin-inputs ${errors.pin ? 'error' : ''}`}>
                      {[0, 1, 2, 3].map(i => (
                        <input
                          key={`pin-${i}`}
                          type="password"
                          inputMode="numeric"
                          maxLength={1}
                          data-pin={`pin-${i}`}
                          value={formData.pin[i] || ''}
                          onChange={e => handlePinInput(i, e.target.value, 'pin')}
                          onKeyDown={e => handlePinKeyDown(e, i, 'pin')}
                        />
                      ))}
                    </div>
                    {errors.pin && <span className="field-error">{errors.pin}</span>}
                  </div>
                  <div className="pin-group">
                    <span className="pin-label">{t('addChild.confirmPin')}</span>
                    <div className={`pin-inputs ${errors.confirmPin ? 'error' : ''}`}>
                      {[0, 1, 2, 3].map(i => (
                        <input
                          key={`confirmPin-${i}`}
                          type="password"
                          inputMode="numeric"
                          maxLength={1}
                          data-pin={`confirmPin-${i}`}
                          value={formData.confirmPin[i] || ''}
                          onChange={e => handlePinInput(i, e.target.value, 'confirmPin')}
                          onKeyDown={e => handlePinKeyDown(e, i, 'confirmPin')}
                        />
                      ))}
                    </div>
                    {errors.confirmPin && <span className="field-error">{errors.confirmPin}</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Avatar */}
          {step === 2 && (
            <div className="form-step">
              <div className="avatar-grid">
                {AVATARS.map(avatar => {
                  const avatarKey = avatar.id === 'avatar_1' ? 'coolCat' :
                    avatar.id === 'avatar_2' ? 'happyDog' :
                    avatar.id === 'avatar_3' ? 'smartOwl' :
                    avatar.id === 'avatar_4' ? 'braveLion' :
                    avatar.id === 'avatar_5' ? 'friendlyPanda' :
                    avatar.id === 'avatar_6' ? 'curiousBunny' :
                    avatar.id === 'avatar_7' ? 'playfulPenguin' : 'mightyElephant';
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      className={`avatar-option ${formData.avatarId === avatar.id ? 'selected' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, avatarId: avatar.id }))}
                    >
                      <span className="avatar-emoji">{avatar.emoji}</span>
                      <span className="avatar-name">{t(`addChild.avatars.${avatarKey}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Learning Preferences */}
          {step === 3 && (
            <div className="form-step">
              <div className="learning-options">
                {LEARNING_STYLES.map(style => (
                  <button
                    key={style.value}
                    type="button"
                    className={`learning-option ${formData.learningStyle === style.value ? 'selected' : ''}`}
                    onClick={() => setFormData(prev => ({ ...prev, learningStyle: style.value }))}
                  >
                    <span className="learning-icon">{style.icon}</span>
                    <div className="learning-text">
                      <span className="learning-label">{t(`addChild.learningStyles.${style.value}`)}</span>
                      <span className="learning-desc">{t(`addChild.learningStyles.${style.value}Desc`)}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="profile-preview">
                <h4>{t('addChild.profilePreview')}</h4>
                <div className="preview-content">
                  <div className="preview-avatar">
                    {AVATARS.find(a => a.id === formData.avatarId)?.emoji || '🐱'}
                  </div>
                  <div className="preview-info">
                    <span className="preview-name">{formData.displayName || t('addChild.child')}</span>
                    <span className="preview-meta">
                      {t('addChild.yearsOld', { age: formData.age })} • {
                        parseInt(formData.grade) === 0
                          ? t('addChild.gradePreK')
                          : t('addChild.gradeLevel', { level: formData.grade })
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {step > 1 && (
            <button type="button" className="btn-secondary" onClick={handleBack}>
              {t('addChild.back')}
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              className="btn-primary"
              onClick={handleNext}
              style={step === 1 ? { width: '100%' } : {}}
            >
              {t('addChild.continue')}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? t('addChild.creating') : t('addChild.submit')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddChildModal;
