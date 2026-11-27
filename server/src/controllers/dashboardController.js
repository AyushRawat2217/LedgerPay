import { getActivity, getSummary } from '../services/dashboardService.js'
import { success } from '../utils/response.js'

export async function summary(request, response) {
  response.json(success(await getSummary(request.user.id, request.input), 'Dashboard summary retrieved.'))
}

export async function activity(request, response) {
  response.json(success(await getActivity(request.user.id, request.input), 'Recent activity retrieved.'))
}
