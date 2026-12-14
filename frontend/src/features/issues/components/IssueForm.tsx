import { useId, useState, type FormEvent } from 'react'
import { ApiError, PRIORITIES, type Issue, type Priority } from '../../../api/client'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../lib/cn'
import { useCreateIssue } from '../hooks/mutations'
import { useCategories } from '../hooks/queries'

type Errors = Partial<Record<'title' | 'categoryId' | 'description' | 'priority' | 'form', string>>

const TITLE_MIN = 3
const TITLE_MAX = 200
const DESCRIPTION_MAX = 4000

const priorityStyles: Record<Priority, string> = {
  Critical:
    'peer-checked:border-[var(--dot-critical)] peer-checked:bg-[var(--badge-critical-bg)] peer-checked:text-[var(--badge-critical-fg)]',
  High: 'peer-checked:border-[var(--dot-high)] peer-checked:bg-[var(--badge-high-bg)] peer-checked:text-[var(--badge-high-fg)]',
  Medium:
    'peer-checked:border-[var(--dot-medium)] peer-checked:bg-[var(--badge-medium-bg)] peer-checked:text-[var(--badge-medium-fg)]',
  Low: 'peer-checked:border-[var(--dot-low)] peer-checked:bg-[var(--badge-low-bg)] peer-checked:text-[var(--badge-low-fg)]',
}

const inputClass =
  'w-full rounded-md border border-border bg-surface px-3 text-sm text-fg placeholder:text-muted/70 ' +
  'focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none aria-[invalid=true]:border-danger'

export function IssueForm({ onCreated, onCancel }: { onCreated: (issue: Issue) => void; onCancel: () => void }) {
  const id = useId()
  const categories = useCategories()
  const createIssue = useCreateIssue()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [errors, setErrors] = useState<Errors>({})

  function validate(): Errors {
    const next: Errors = {}
    const trimmed = title.trim()
    if (!trimmed) next.title = 'Enter a title.'
    else if (trimmed.length < TITLE_MIN) next.title = `Use at least ${TITLE_MIN} characters.`
    else if (trimmed.length > TITLE_MAX) next.title = `Use at most ${TITLE_MAX} characters.`
    if (!categoryId) next.categoryId = 'Choose a category.'
    if (description.length > DESCRIPTION_MAX) next.description = `Use at most ${DESCRIPTION_MAX} characters.`
    return next
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(`${id}-${Object.keys(found)[0]}`)?.focus()
      return
    }

    try {
      const issue = await createIssue.mutateAsync({
        title: title.trim(),
        description: description.trim() || null,
        categoryId: Number(categoryId),
        priority,
      })
      onCreated(issue)
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        setErrors(Object.fromEntries(Object.entries(error.fieldErrors).map(([k, v]) => [k, v[0]])))
      } else {
        setErrors({ form: 'The issue could not be saved. Please try again.' })
      }
    }
  }

  const describedBy = (field: keyof Errors) => (errors[field] ? `${id}-${field}-error` : undefined)
  const fieldError = (field: keyof Errors) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className="mt-1.5 text-xs font-medium text-danger">
        {errors[field]}
      </p>
    )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor={`${id}-title`} className="mb-1.5 block text-sm font-semibold">
          Issue Title
        </label>
        <input
          id={`${id}-title`}
          className={cn(inputClass, 'h-11')}
          placeholder="e.g. Server connection timeout in room 4B"
          value={title}
          maxLength={TITLE_MAX}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!errors.title}
          aria-describedby={describedBy('title')}
          // The form only renders inside the dialog that just opened, so focusing its first field is expected.
          // oxlint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
        />
        {fieldError('title')}
      </div>

      <div>
        <label htmlFor={`${id}-categoryId`} className="mb-1.5 block text-sm font-semibold">
          Category
        </label>
        <select
          id={`${id}-categoryId`}
          className={cn(inputClass, 'h-11')}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-invalid={!!errors.categoryId}
          aria-describedby={describedBy('categoryId')}
        >
          <option value="">Select a category</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {fieldError('categoryId')}
      </div>

      <div>
        <label htmlFor={`${id}-description`} className="mb-1.5 block text-sm font-semibold">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id={`${id}-description`}
          className={cn(inputClass, 'min-h-24 resize-y py-2')}
          placeholder="What happened, where, and what has been tried"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={!!errors.description}
          aria-describedby={describedBy('description')}
        />
        {fieldError('description')}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Priority Level</legend>
        <div className="grid grid-cols-4 gap-2">
          {PRIORITIES.map((p) => (
            <label key={p} className="relative">
              <input
                type="radio"
                name={`${id}-priority`}
                value={p}
                checked={priority === p}
                onChange={() => setPriority(p)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex h-11 cursor-pointer items-center justify-center rounded-md border border-border text-sm font-medium',
                  'peer-focus-visible:ring-2 peer-focus-visible:ring-primary hover:bg-surface-muted',
                  priorityStyles[p],
                )}
              >
                {p}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {errors.form && (
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 md:flex-row md:justify-end">
        <Button variant="outline" size="lg" className="md:h-10" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="lg" className="uppercase md:h-10" disabled={createIssue.isPending}>
          {createIssue.isPending ? 'Saving…' : 'Save Issue'}
        </Button>
      </div>
    </form>
  )
}
