import { creditsKey } from './api/creditsStore.ts'
import { HomePage } from './home/HomePage.tsx'
import { ResultPage } from './result/ResultPage.tsx'
import { useRoute } from './routing/useRoute.ts'

function App() {
  const route = useRoute()
  if (route.name === 'home') {
    return <HomePage />
  }
  const { target, screen, card } = route
  return <ResultPage key={creditsKey(target)} target={target} screen={screen} card={card} />
}

export default App
