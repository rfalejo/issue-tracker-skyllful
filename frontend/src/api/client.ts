import createClient from 'openapi-fetch'
import type { components, paths } from './schema'

export type Issue = components['schemas']['IssueDto']
export type IssuePage = components['schemas']['PagedResultOfIssueDto']
export type IssueStats = components['schemas']['IssueStatsDto']
export type Category = components['schemas']['CategoryDto']
export type Priority = components['schemas']['Priority']
export type IssueStatus = components['schemas']['IssueStatus']
export type CreateIssueRequest = components['schemas']['CreateIssueRequest']
type ProblemDetails = components['schemas']['HttpValidationProblemDetails']

export const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low']

export const api = createClient<paths>({ baseUrl: '' })

/** An error response from the API, carrying its ProblemDetails body when there is one. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, problem?: ProblemDetails) {
    super(problem?.detail ?? problem?.title ?? `Request failed (${status})`)
    this.status = status
    // ASP.NET reports field names as declared (Title); the form uses camelCase.
    this.fieldErrors = Object.fromEntries(
      Object.entries(problem?.errors ?? {}).map(([key, messages]) => [
        key.charAt(0).toLowerCase() + key.slice(1),
        messages,
      ]),
    )
  }
}

/** Unwraps an openapi-fetch result, throwing ApiError for non-2xx responses. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (!result.response.ok || result.data === undefined) {
    throw new ApiError(result.response.status, result.error as ProblemDetails | undefined)
  }
  return result.data
}
