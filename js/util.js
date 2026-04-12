var log_messages = "";
var errorClass = "error-style";
function htmlDecode(value) {
	return $("<div/>").html(value).text();
}

function addMessage(message, showNow) {
	log_messages = log_messages.concat("<li class='error-msg'>").concat(message).concat("</li>");

	if (showNow) {
		flushMessages();
	}
}

function flushMessages() {
	if(log_messages.length > 0){
		$.alert(log_messages);
		log_messages = "";
	}
}

function isInvalidText(element, value, regexp, tip) {
	var isInvalid = !(regexp.test(value));

	if (isInvalid) {
		addMessage(tip);
	}

	elementErrorClass(element, isInvalid);

	return isInvalid;
}

function isEmpty(element, value, tip) {
	var isEmpty = value.trim().length == 0;
	
	if (isEmpty) {
		addMessage(tip);
	}
	
	elementErrorClass(element, isEmpty);
	
	return isEmpty;
}

function elementErrorClass(element, set){
	if(element !== null){
		var hasClass = element.className.indexOf(errorClass) > -1;
			
		if(set || hasClass){
			element.classList.add(errorClass);
		} else {
			element.classList.remove(errorClass);
		}
	}
}

function clearElement(element){
	if(element !== null){
		element.classList.remove(errorClass);
	}
}


function fastValidation(element, regexp, tip) {
	var isInvalid = !(regexp.test(element.value));

	if (isInvalid) {
		//showTip(tip);
	}

	setErrorClass(element, isInvalid);

	return isInvalid;
}


function setErrorClass(element, set){
	if(element !== null){
		if(set){
			element.classList.add(errorClass);
		} else {
			element.classList.remove(errorClass);
		}
	}
}

function searchIndexByText(element, text){
	var rest = -1;
	for (var i = 0; i < element.length; i++) {
		if(element.options[i].value == text){
			rest = i;
		}
	}
	return rest;
}