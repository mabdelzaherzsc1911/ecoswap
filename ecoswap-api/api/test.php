<?php
$name="mariam";
$age=22;
$uni="eelu";
$skills =["react","php","js"];
echo  $name . "" . $age . "" . $skills[1];
$user=[
    "name"=>"mariam",
    "gpa" =>2.0,
    "age"=>22

];
function calculateTotal($price, $quantity){
    echo $price * $quantity;
}
calculateTotal(9,2);
$user = [
    "name" => "Mariam",
    "skills" => ["React", "PHP", "Java"]
];
echo $user["skills"][1];
function add($a, $b = 10){
    return $a + $b;
}

echo add(5);
