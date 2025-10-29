import logo from './logo.svg';
import './App.css';
import StoreGenerator from "./components/StoreGenerator";
import {PrimeReactProvider} from "primereact/api";

import "primereact/resources/themes/lara-light-cyan/theme.css"

function App() {
    return <>
        <div className={"test"}>
        <PrimeReactProvider>
            <StoreGenerator />
        </PrimeReactProvider>
        </div>
    </>
}

export default App;
