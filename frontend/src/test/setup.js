import '@testing-library/jest-dom'

global.score = 0
global.mockHistory = []

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

window.scrollTo = jest.fn()