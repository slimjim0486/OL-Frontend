import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { profileAPI } from '../../services/api/profileAPI';
import { useAuth } from '../../context/AuthContext';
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

const EditChildModal = ({ child, onClose, onSuccess, onDelete }) => {
  const { t } = useTranslation('parent');
  const { updateChildProfile, removeChildProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    displayName: child.displayName || '',
    avatarId: child.avatarUrl || 'avatar_1',
    learningStyle: child.learningStyle?.toLowerCase() || 'visual',
    curriculumType: child.curriculumType?.toLowerCase() || 'american',
    language: child.preferredLanguage || 'en',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.displayName.trim()) {
      newErrors.displayName = t('addChild.errors.nameRequired');
    } else if (formData.displayName.length > 50) {
      newErrors.displayName = t('addChild.errors.nameTooLong');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const updateData = {
        displayName: formData.displayName.trim(),
        avatarId: formData.avatarId,
        learningStyle: formData.learningStyle,
        curriculumType: formData.curriculumType,
        language: formData.language,
      };

      const response = await profileAPI.updateProfile(child.id, updateData);

      if (response.success) {
        updateChildProfile(child.id, response.data);
        onSuccess?.();
      }
    } catch (err) {
      setErrors({ submit: err.message || t('editChild.errors.updateFailed') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    setErrors({});

    try {
      await profileAPI.deleteProfile(child.id);
      removeChildProfile(child.id);
      onDelete?.();
    } catch (err) {
      setErrors({ submit: err.message || t('editChild.errors.deleteFailed') });
      setShowDeleteConfirm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvatarEmoji = (avatarId) => {
    const avatar = AVATARS.find(a => a.id === avatarId);
    return avatar?.emoji || '🐱';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container edit-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Delete Confirmation */}
        {showDeleteConfirm ? (
          <div className="delete-confirm">
            <div className="delete-icon">⚠️</div>
            <h3>{t('editChild.deleteTitle', { name: child.displayName })}</h3>
            <p>{t('editChild.deleteWarning')}</p>
            {errors.submit && <div className="modal-error">{errors.submit}</div>}
            <div className="delete-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isSubmitting}
              >
                {t('editChild.cancel')}
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? t('editChild.deleting') : t('editChild.deleteProfile')}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header with child info */}
            <div className="modal-header edit-header">
              <div className="edit-child-info">
                <div className="edit-avatar">
                  {getAvatarEmoji(formData.avatarId)}
                </div>
                <div>
                  <h2>{t('editChild.title')}</h2>
                  <p className="modal-subtitle">{child.displayName}</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="modal-tabs">
              <button
                className={`modal-tab ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                {t('editChild.tabs.profile')}
              </button>
              <button
                className={`modal-tab ${activeTab === 'avatar' ? 'active' : ''}`}
                onClick={() => setActiveTab('avatar')}
              >
                {t('editChild.tabs.avatar')}
              </button>
              <button
                className={`modal-tab ${activeTab === 'learning' ? 'active' : ''}`}
                onClick={() => setActiveTab('learning')}
              >
                {t('editChild.tabs.learning')}
              </button>
            </div>

            {errors.submit && <div className="modal-error">{errors.submit}</div>}

            <div className="modal-body">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="form-step">
                  <div className="form-group">
                    <label>{t('editChild.displayName')}</label>
                    <input
                      type="text"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleChange}
                      placeholder={t('editChild.displayNamePlaceholder')}
                      className={errors.displayName ? 'error' : ''}
                    />
                    {errors.displayName && <span className="field-error">{errors.displayName}</span>}
                    <span className="field-hint">{t('editChild.displayNameHint')}</span>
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

                  <div className="form-group">
                    <label>{t('editChild.preferredLanguage')}</label>
                    <select
                      name="language"
                      value={formData.language}
                      onChange={handleChange}
                    >
                      <option value="en">{t('editChild.languages.english')}</option>
                      <option value="ar">{t('editChild.languages.arabic')}</option>
                    </select>
                  </div>

                  <div className="info-box">
                    <span className="info-icon">ℹ️</span>
                    <p>{t('editChild.ageGradeNote')}</p>
                  </div>
                </div>
              )}

              {/* Avatar Tab */}
              {activeTab === 'avatar' && (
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

              {/* Learning Tab */}
              {activeTab === 'learning' && (
                <div className="form-step">
                  <label className="section-label">{t('addChild.learningStyle')}</label>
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
                </div>
              )}
            </div>

            <div className="modal-footer edit-footer">
              <button
                type="button"
                className="btn-delete"
                onClick={() => setShowDeleteConfirm(true)}
              >
                {t('editChild.deleteProfile')}
              </button>
              <div className="footer-right">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  {t('editChild.cancel')}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t('editChild.saving') : t('editChild.saveChanges')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EditChildModal;
