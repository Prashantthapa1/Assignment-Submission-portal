'use client';

import Input from '../common/Input';
import Button from '../common/Button';

/**
 * Reusable Form Component for Assignment (Create/Edit)
 * Acts as a Dumb Component (UI Only)
 */
export default function AssignmentForm({
    title = 'Create Assignment',
    formData,
    loading,
    onChange,
    onSubmit,
    onCancel,
    submitLabel = 'Create Assignment'
}) {
    return (
        <div className="container mx-auto px-4 max-w-2xl">
            <h1 className="text-3xl font-bold mb-6 text-gray-600">{title}</h1>
            
            <form onSubmit={onSubmit} className="bg-white shadow-md rounded-lg p-6 space-y-4">
                
                <Input
                    label="Title *"
                    name="title"
                    required
                    value={formData.title}
                    onChange={onChange}
                    placeholder="e.g., Midterm Project"
                />

                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={onChange}
                        rows="4"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                        placeholder="Detailed instructions..."
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Max Score"
                        type="number"
                        name="max_score"
                        required
                        min="1"
                        value={formData.max_score}
                        onChange={onChange}
                    />
                    <Input
                        label="Grace Period (Days)"
                        type="number"
                        name="grace_period_days"
                        value={formData.grace_period_days}
                        onChange={onChange}
                        min="0"
                    />
                </div>

                <Input
                    label="Due Date *"
                    type="datetime-local"
                    name="due_date"
                    required
                    value={formData.due_date}
                    onChange={onChange}
                />

                <Input
                    label="Attachment (Optional)"
                    type="file"
                    name="file"
                    onChange={onChange}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 -mt-3 ml-1">Upload reference material or instructions.</p>

                <div className="pt-4 flex items-center justify-end space-x-4">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        isLoading={loading}
                    >
                        {submitLabel}
                    </Button>
                </div>

            </form>
        </div>
    );
}
