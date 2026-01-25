import React, { useState, useEffect } from 'react';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

const EditAssignmentForm = ({ assignment, onSave, onCancel, saving }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        maxScore: '',
        file: null
    });

    useEffect(() => {
        if (assignment) {
            const date = new Date(assignment.due_date);
            // Simple hack for datetime-local
            const dateString = !isNaN(date.getTime()) 
                ? new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, 16)
                : '';

            setFormData({
                title: assignment.title,
                description: assignment.description || '',
                dueDate: dateString,
                maxScore: assignment.max_score,
                file: null
            });
        }
    }, [assignment]);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: files ? files[0] : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onSave(formData, formData.file);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Assignment</h2>
            
            <Input
                label="Assignment Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
            />

            <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                    Description
                </label>
                <textarea
                    name="description"
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-400 text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                    label="Due Date"
                    name="dueDate"
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={handleChange}
                    required
                />
                
                <Input
                    label="Maximum Score"
                    name="maxScore"
                    type="number"
                    min="1"
                    value={formData.maxScore}
                    onChange={handleChange}
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Replace Attachment (Optional)
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <div className="text-sm text-gray-600">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                                <span>Upload a file</span>
                                <input 
                                    id="file-upload" 
                                    name="file" 
                                    type="file" 
                                    className="sr-only" 
                                    onChange={handleChange}
                                />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">
                            PDF, DOC, DOCX up to 10MB
                        </p>
                        {formData.file && (
                             <p className="text-sm text-green-600 font-semibold mt-2">
                                Selected: {formData.file.name}
                             </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 border-t pt-4">
                <Button type="button" onClick={onCancel} variant="secondary">
                    Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </form>
    );
};

export default EditAssignmentForm;
