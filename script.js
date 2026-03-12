let devices = [

{
tag:"UWT-1023",
type:"Laptop",
building:"Science Building",
room:"SCP 105",
status:"Active"
},

{
tag:"UWT-2104",
type:"Monitor",
building:"Library",
room:"LBY 220",
status:"In Use"
},

{
tag:"UWT-3101",
type:"Desktop",
building:"Milgard Hall",
room:"MGH 315",
status:"Available"
}

]

function searchAsset(){

let input=document.getElementById("searchInput").value.toUpperCase()

let device=devices.find(d=>d.tag===input)

if(device){

document.getElementById("deviceCard").classList.remove("hidden")
document.getElementById("notFound").classList.add("hidden")

document.getElementById("assetTag").innerText=device.tag
document.getElementById("deviceType").innerText=device.type
document.getElementById("building").innerText=device.building
document.getElementById("room").innerText=device.room
document.getElementById("status").innerText=device.status

}else{

document.getElementById("deviceCard").classList.add("hidden")
document.getElementById("notFound").classList.remove("hidden")

}

}

function addDevice(){

let newDevice={

tag:document.getElementById("newTag").value,
type:document.getElementById("newType").value,
building:document.getElementById("newBuilding").value,
room:document.getElementById("newRoom").value,
status:document.getElementById("newStatus").value

}

devices.push(newDevice)

alert("Device saved!")

}
