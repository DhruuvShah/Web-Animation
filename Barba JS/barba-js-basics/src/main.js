import "./style.css";
import barba from "@barba/core";

barba.init({
  transitions: [
    {
      leave(data) {
        console.log("The old page is leaving!");
      },
      enter(data) {
        console.log("The new page is entering!");
      },
    },
  ],
});
