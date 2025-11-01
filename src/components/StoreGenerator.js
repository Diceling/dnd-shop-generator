import {Button} from 'primereact/button'
import {useState} from "react";
import {Dropdown} from "primereact/dropdown";
import './StoreGenerator.css';
import {magicItems} from "../data/magicItems";
import {equipment} from "../data/equipment";
import {MultiSelect} from "primereact/multiselect";
import {Checkbox} from "primereact/checkbox";
import TieredSelector from "./TieredSelector";
import {JSONTree} from "react-json-tree";
import NewTieredSelector from "./NewTieredSelector";


const rarities = ["Common", "Uncommon", "Rare", "Very Rare", "Legendary"]

const raritiesNrs = {"Common": 1, "Uncommon": 2, "Rare": 3, "Very Rare": 4, "Legendary": 5}

const sources = ["DMG 2014", "TCoE", "XgtE"]

const stockQuantities = ["Low", "Medium", "High", "Abundant"]

const stockByLevel = {Low: "0,5", Medium: "6,20", High: "20,50", Abundant: "51,100"}


const equipmentCategories = {

    "Weapons": {
        "Martial Melee Weapons": "Martial Melee Weapons",
        "Martial Ranged Weapons": "Martial Ranged Weapons",
        "Simple Melee Weapons": "Simple Melee Weapons",
        "Simple Ranged Weapons": "Simple Ranged Weapons",
        "Ammunition": "Ammunition",
        "Test": ["A", "B", "C"]
    },
    "Armor": {
        "Shield": "Shield",
        "Light Armor": "Light Armor",
        "Medium Armor": "Medium Armor",
        "Heavy Armor": "Heavy Armor"
    },

    "Focus and Holy Symbols": {
        "Drudic Focus": "Drudic Focus",
        "Arcane Focuses": "Arcane Focuses",
        "Spellcasting": "Spellcasting",
        "Holy Symbol": "Holy Symbol"
    },
    "Kits, Sets, Tools and Instruments": {
        "Musical Instrument": "Musical Instrument",
        "Artisan's Tools": "Artisan's Tools",
        "Kit": "Kit",
        "Gaming Set": "Gaming Set",
        "Pack": "Pack",
        "Tools": "Tools"
    },
    "Mounts, Vehicles and accessories": {
        "Airborne and Waterborne Vehicles": "Airborne and Waterborne Vehicles",
        "Mounts and Other Animals": "Mounts and Other Animals",
        "Track, Harness, and Drawn Vehicles": "Track, Harness, and Drawn Vehicles"
    },
    "Food, Drink and Lodging": {
        "Lodging": "Lodging",
        "Drink": "Drink",
        "Food": "Food"
    },
    "Hirelings": "Hirelings",
    "Travel": "Travel",
    "Adventuring Gear": "Adventuring Gear"
}

function translateDataForMultiSelect(data) {

    let newData = []

    function createObject(value, data = null) {
        let hasChildren = data !== null
        console.log("CB: " + value)
        let retVal = {value, hasChildren, state: 'unchecked'}
        if (hasChildren) {
            let children = []
            for (const childKey of Object.keys(data)) {
                if (typeof data[childKey] === 'string' || data[childKey] instanceof String) {
                    let childObj = createObject(data[childKey])
                    children.push(childObj)
                } else if (typeof data[childKey] === 'object' || data[childKey] instanceof Object) {
                    let childObj = createObject(childKey, data[childKey])
                    children.push(childObj)
                }

            }
            retVal.children = children
        }
        console.log(retVal)
        return retVal
    }


    for (const key of Object.keys(data)) {
        console.log("Root: " + key)
        let obj = {}
        if (typeof data[key] === 'string' || data[key] instanceof String) {
            obj = createObject(data[key])

        } else if (typeof data[key] === 'object' || data[key] instanceof Object) {
            obj = createObject(key, data[key])
        }
        newData.push(obj)
    }
    return newData
}

function FormattedPrice({price}) {

    let adjustedToCopper = price * 100

    let gold = Math.floor(adjustedToCopper / 100)
    let remains = adjustedToCopper % 100
    let silver = Math.floor(remains / 10)
    let copper = Math.round(remains % 10)

    let goldText = gold > 0 ? gold + "G" : ""
    let silverText = silver > 0 ? (gold > 0 ? ", " : "") + silver + "S" : ""
    let copperText = copper > 0 ? ((silver > 0 || gold > 0) ? ", " : "") + copper + "C" : ""

    return goldText + silverText + copperText
}

function StoreGenerator() {

    let [lowRarity, setLowRarity] = useState(-1);
    let [highRarity, setHighRarity] = useState(-1);
    let [stockQuantity, setStockQuantity] = useState(-1);
    let [magicItemSources, setMagicItemSources] = useState([]);
    let [allowMagicItems, setAllowMagicItems] = useState(false);
    let [limitedQuantity, setLimitedQuantiy] = useState(false);
    let [shopInventory, setShopInventory] = useState([]);
    let [selectedCategories, setSelectedCategories] = useState([]);
    let [categoryTree, setCategoryTree] = useState(translateDataForMultiSelect(equipmentCategories));

    let allowedLowRarities = rarities
    let allowedHighRarities = rarities.slice(rarities.indexOf(lowRarity), rarities.length)

    let allowedMIs = magicItems.filter((item) => {
        if (!magicItemSources.includes(item.source)) {
            return false
        }
        return item.rarityLevel >= raritiesNrs[lowRarity] && item.rarityLevel <= raritiesNrs[highRarity];
    })

    let magicItemClass = allowMagicItems ? "magicItemClass-show" : "magicItemClass-hide"


    function generateShop() {
        let [low, high] = (stockByLevel[stockQuantity] || "10,20").split(',')

        low = parseInt(low)
        high = parseInt(high)

        let nrOfItems = low + Math.floor(Math.random() * (high - low));
        console.log(nrOfItems)

        let allowedEquipment = equipment.filter((item) => {
            return selectedCategories.includes(item.category);
        })
        let inventory = {}
        for (let i = 0; i < nrOfItems; i++) {

            let index = Math.floor(Math.random() * allowedEquipment.length)
            if (!inventory[allowedEquipment[index].name]) {
                inventory[allowedEquipment[index].name] = allowedEquipment[index]
                inventory[allowedEquipment[index].name].amount = 1
            }
            inventory[allowedEquipment[index].name].amount++
        }
        setShopInventory(Object.values(inventory))
    }

    shopInventory = shopInventory.sort((a, b) => {
        return a.name > b.name ? 1 : -1
    })


    return <>
        <div className="main">

            <div className={"top"}>
                <h2>Shop Generator</h2>
                <div>{selectedCategories.sort().join(", ")}</div>
                <Button label="Generate Shop" onClick={() => generateShop()}/>
            </div>
            <div className={"left"}></div>
            <div className={"center"}>
                <div className={"shopcontainer"}>
                    <div className={"shoptop"}>
                        Stock quantity: <Dropdown value={stockQuantity}
                                                  onChange={(e) => setStockQuantity(e.target.value)}
                                                  optionLabel="Shop Quantity"
                                                  options={stockQuantities} placeholder={"Shop Stock"}
                                                  className="w-full md:w-6rem"
                                                  checkmark={true}/>
                        <br/>
                        Allow Magic Items: <Checkbox onChange={e => setAllowMagicItems(e.checked)}
                                                     checked={allowMagicItems}></Checkbox><br/>
                        Limited quantity of items: <Checkbox onChange={e => setLimitedQuantiy(e.checked)}
                                                             checked={limitedQuantity}></Checkbox>
                        <br/>
                        {allowedMIs.length}
                        <div className={magicItemClass}>
                            <MultiSelect value={magicItemSources}
                                         onChange={(e) => setMagicItemSources(e.value)}
                                         options={sources}
                                         maxSelectedLabels={sources.length}/>

                            <Dropdown value={lowRarity}
                                      onChange={(e) => setLowRarity(e.target.value)}
                                      optionLabel="Low Rarity"
                                      options={allowedLowRarities} placeholder={"Test"}
                                      className="w-full md:w-6rem"
                                      checkmark={true}/>
                            <Dropdown value={highRarity}
                                      onChange={(e) => setHighRarity(e.target.value)}
                                      optionLabel="High Rarity"
                                      options={allowedHighRarities} placeholder={"Test"}
                                      className="w-full md:w-6rem"
                                      checkmark={true}/>
                            {magicItemSources}

                        </div>

                    </div>
                    <div className={"shopleft"}>
                        <NewTieredSelector onSelectionChange={setSelectedCategories} items={categoryTree || []}/>

                    </div>
                    <div className={"shopcenter"}>
                        <table className="centeredTable">

                            <tr>
                                <th>Name</th>
                                <th>Price</th>
                                <th>Category</th>
                                <th>Weight</th>
                                {limitedQuantity && <th>Quantity</th>}
                            </tr>
                            {shopInventory.map(item => <>
                                <tr>
                                    <td> {item.name}<br/></td>
                                    <td><FormattedPrice price={item.price}/> <br/></td>
                                    <td> {item.category}<br/></td>
                                    <td> {item.weight}<br/></td>
                                    {limitedQuantity && <td> {item.amount}<br/></td>}

                                </tr>
                            </>)}

                        </table>

                        <div><JSONTree data={categoryTree}/></div>

                    </div>
                </div>
            </div>
            <div className={"right"}></div>
            <div className={"bottom"}></div>
        </div>
    </>
}


export default StoreGenerator;