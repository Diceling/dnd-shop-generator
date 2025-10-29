import {Checkbox} from "primereact/checkbox";
import {useState} from "react";
import {MultiStateCheckbox} from "primereact/multistatecheckbox";
import 'primeicons/primeicons.css';


function TieredSelector({items, selectedItems, setSelectedItems}) {



    function changeSelectedItemsEndpoint(item) {


        setSelectedItems(prev => {
            if (prev.includes(item)) {
                // remove
                return prev.filter(i => i !== item)
            } else {
                // add
                return [...prev, item]
            }
        })
    }

    function changeSelectedItemsNonEndpoint(item, subItems) {

    }

    function EndpointSelector({item}) {


        let checked = selectedItems.includes(item);
        return <>
            {item}: <Checkbox onChange={e => changeSelectedItemsEndpoint(item)}
                              checked={checked}></Checkbox>
            <br/>
        </>

    }

    function NonEndpointSelector({k, items}) {

        let value = 'unchecked'
        if (selectedItems.includes(k)) {
            value = 'checked'
        } else {
            let checkedCount = 0
            for (const itemKey of Object.keys(items)) {
                if (selectedItems.includes(itemKey)) {
                    checkedCount++
                }
            }
            if (checkedCount === Object.keys(items).length) {
                value = 'checked'

            } else if (checkedCount > 0) {
                value = 'indeterminate'
            }
        }

        return <>
            <div><strong>{k}</strong>
                <ThreeValueCheckbox value={value} onChange={(function () {
                    return changeSelectedItemsEndpoint(k, false)
                })}/>
            </div>
            <div>
                {Object.keys(items).map((key) => <>
                    {(typeof items[key] === 'string' || items[key] instanceof String) && <><EndpointSelector
                        item={items[key]}/></>}
                    {(typeof items[key] === 'object' || items[key] instanceof Object) && <><NonEndpointSelector k={key}
                                                                                                                items={items[key]}/></>}
                </>)}
            </div>
        </>
    }


    return <>
        {Object.keys(items).map((key) => <>
            {(typeof items[key] === 'string' || items[key] instanceof String) && <><EndpointSelector
                item={items[key]}/></>}
            {(typeof items[key] === 'object' || items[key] instanceof Object) && <><NonEndpointSelector k={key}
                                                                                                        items={items[key]}/></>}
        </>)}
    </>
}
function ThreeValueCheckbox({value, onChange}) {

    //const [value, setValue] = useState('unchecked')
    const options = [
        {value: 'unchecked', icon: ''},
        {value: 'indeterminate', icon: 'pi pi-ellipsis-h'},
        {value: 'checked', icon: 'pi pi-check'}]


    function handleChange(e) {
        //setValue(e.value)
        console.log("Testing")

        onChange()
    }

    return <><MultiStateCheckbox defaultValue={'unchecked'} options={options} value={value}
                                 onChange={(e) => handleChange(e)} optionValue="value"/></>

}


export default TieredSelector;