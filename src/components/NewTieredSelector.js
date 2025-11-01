import React, {useState, useEffect} from "react";
import {Checkbox} from "primereact/checkbox";
import {MultiStateCheckbox} from "primereact/multistatecheckbox";
import './NewTieredSelector.css';

/* ------------------------------
   TREE HELPERS
--------------------------------*/

function updateItemInTree(tree, updatedItem) {
    return tree.map((item) => {
        if (item.value === updatedItem.value) return updatedItem;
        if (item.children)
            return {...item, children: updateItemInTree(item.children, updatedItem)};
        return item;
    });
}

function setStateRecursively(item, newState) {
    if (!item.children || item.children.length === 0)
        return {...item, state: newState};
    return {
        ...item,
        state: newState,
        children: item.children.map((child) =>
            setStateRecursively(child, newState)
        ),
    };
}

function deriveParentState(children) {
    const allChecked = children.every((c) => c.state === "checked");
    const allUnchecked = children.every((c) => c.state === "unchecked");
    if (allChecked) return "checked";
    if (allUnchecked) return "unchecked";
    return "indeterminate";
}

function updateTreeAfterChildChange(tree) {
    return tree.map((item) => {
        if (item.children && item.children.length > 0) {
            const updatedChildren = updateTreeAfterChildChange(item.children);
            return {
                ...item,
                children: updatedChildren,
                state: deriveParentState(updatedChildren),
            };
        }
        return item;
    });
}

/* Flatten selected (checked) items */
function flattenSelectedItems(tree) {
    let result = [];
    for (const item of tree) {
        if (item.state === "checked" && !item.hasChildren) {
            result.push(item.value);
        }
        if (item.children) {
            result = result.concat(flattenSelectedItems(item.children));
        }
    }
    return result;
}

/* ------------------------------
   COMPONENTS
--------------------------------*/

function ThreeValueCheckbox({item, onChange}) {
    const options = [
        {value: "unchecked", icon: ""},
        {value: "indeterminate", icon: "pi pi-ellipsis-h"},
        {value: "checked", icon: "pi pi-check"},
    ];

    function handleChange(e) {
        const newItem = setStateRecursively(item, e.value);
        onChange(newItem);
    }

    return (
        <MultiStateCheckbox
            value={item.state}
            options={options}
            onChange={handleChange}
            optionValue="value"
        />
    );
}

function EndpointSelector({item, onChange, depth}) {
    function handleCheck(e) {
        const newState = e.checked ? "checked" : "unchecked";
        onChange({...item, state: newState});
    }

    return <>
        <div className="tree-item" style = {{paddingLeft: `${depth}rem`}}>
            <div className={"tree-label"}>{item.value}{" "} </div>
            <div className={"tree-checkbox"}>
                <Checkbox checked={item.state === "checked"} onChange={handleCheck}/>
            </div>

        </div>
    </>

}

function NonEndpointSelector({item, onChange, depth = 0}) {

    const [toggle, setToggle] = useState(true);

    const hideorshow = toggle ? "show" : "hide";
    return (
        <div>
            <div className={"tree-item"} style ={{paddingLeft: `${depth}rem`}}>
                <span className={"tree-label"} onClick={() => setToggle(!toggle)}><strong>{item.value}</strong>{" "}</span>
                <span className={"tree-checkbox"}><ThreeValueCheckbox item={item} onChange={onChange}/></span>
            </div>
            <div className={hideorshow}>
                {item.children.map((child) =>
                    child.hasChildren ? (
                        <NonEndpointSelector
                            key={child.value}
                            item={child}
                            onChange={onChange}
                            depth={depth + 1}
                        />
                    ) : (
                        <EndpointSelector
                            key={child.value}
                            item={child}
                            onChange={onChange}
                            depth={depth + 1}
                        />
                    )
                )}
            </div>
        </div>
    );
}

/* ------------------------------
   ROOT COMPONENT
--------------------------------*/

export default function NewTieredSelector({items: initialItems, onSelectionChange}) {
    const [items, setItems] = useState(initialItems);

    function handleChange(updatedItem) {
        let newTree = updateItemInTree(items, updatedItem);
        newTree = updateTreeAfterChildChange(newTree);
        setItems(newTree);
    }

    // 🔥 Whenever tree updates, notify parent
    useEffect(() => {
        if (onSelectionChange) {
            const selectedValues = flattenSelectedItems(items);
            onSelectionChange(selectedValues);
        }
    }, [items, onSelectionChange]);

    return (
        <div>
            {items.map((item) =>
                item.hasChildren ? (
                        <NonEndpointSelector
                            key={item.value}
                            item={item}
                            onChange={handleChange}
                        />

                ) : (
                        <EndpointSelector
                            key={item.value}
                            item={item}
                            onChange={handleChange}
                            depth={0}
                        />
                )
            )}
        </div>
    );
}

