import { useContent } from '../context/ContentContext'

export default function Backdrop() {
  const { profile } = useContent()
  const scene = profile?.backdropUrl || '/images/gel-fluid.jpg'

  return (
    <div className="pf-backdrop" aria-hidden="true">
      <img className="pf-backdrop__scene" src={scene} alt="" />

      <div className="pf-backdrop__mist pf-backdrop__mist--1" />
      <div className="pf-backdrop__mist pf-backdrop__mist--2" />
      <div className="pf-backdrop__mist pf-backdrop__mist--3" />

      <div className="pf-gel">
        <img className="pf-gel__photo" src={scene} alt="" />
        <div className="pf-gel__gloss" />
        <div className="pf-gel__caustic" />
      </div>

      <div className="pf-backdrop__veil" />
    </div>
  )
}
