class AppComposant extends React.Component {
  constructor(props) {
    super(props)
    this.state =  { compteur : 0 }
  }

  compteurIncrement() {
    this.setState( { compteur: this.state.compteur + 1 })
  }

  render() {
    return(
      <div>
        <button onClick={ () => this.compteurIncrement()}>Click Me</button>
        <Compteur valeur= { this.state.compteur }/>
      </div>
    )
  }
}

function Compteur({ valeur }) {
  return(
    <div>Valeur du compteur : {valeur}</div>
  )
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<AppComposant />);