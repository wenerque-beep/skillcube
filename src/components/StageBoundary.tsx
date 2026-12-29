import { Component, Suspense, type ReactNode } from 'react'

type Props = { children: ReactNode; fallback: ReactNode }
export default class StageBoundary extends Component<Props> {
  state = { failed: false }
  static getDerivedStateFromError() { return {failed:true} }
  failed=()=>this.setState({failed:true})
  componentDidMount(){document.addEventListener('stagefailed',this.failed)}
  componentWillUnmount(){document.removeEventListener('stagefailed',this.failed)}
  render() {
    if(this.state.failed) return this.props.fallback
    return <Suspense fallback={<div className="loading" role="status">◌ &nbsp; OPTICS / 03</div>}>
      {this.props.children}
    </Suspense>
  }
}
