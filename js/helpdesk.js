var added_objects = [];
var deleted_objects = [];
var processes_affected = [];
var added_repo = [];
var deleted_repo = [];



function loadDBObjectList() {
	for (var i = 0; i < item_changed_objects.length; i++) {
		var object = item_changed_objects[i];

		addObject(object.object_id, object.object_name, object.object_type, object.object_type_name, object.object_version);
	}
	for (var i = 0; i < item_repositories.length; i++) {
		var repo = item_repositories[i];

		addRepo(repo.item_repository_id, repo.repository_name, repo.repository_id, repo.repository_commit, repo.observation);
	}
}

function addSingleObject() {
	var name = document.getElementById("object_name");
	var type = document.getElementById("object_type");
	var typeName = type.options[type.selectedIndex];
	var version = document.getElementById("object_version");

	if (isValidObject(name, type, version)) {
		addObject(null, name.value, type.value, typeName.text, version.value);
		name.value = "";
		type.value = "";
		version.value = "";
	}

}

function addObject(id, name, typeId, typeName, version) {
	var table = document.getElementById("added_objects");
	var row = table.insertRow();
	var nameCell = row.insertCell(0);
	var typeNameCell = row.insertCell(1);
	var versionCell = row.insertCell(2);
	var deleteIconCell = row.insertCell(3);

	name = name.toUpperCase().trim();
	typeName = typeName.toUpperCase().trim();
	version = version.trim();

	nameCell.innerHTML = name;
	typeNameCell.innerHTML = typeName;
	versionCell.innerHTML = version;
	deleteIconCell.innerHTML = '<img src="./images/trash_small.gif" width="16" height="16" alt="edit" onclick="deleteObject(this.parentNode.parentNode.rowIndex);" border="0" style="cursor: pointer;">';
	setStyleTable("added_objects");

	added_objects.push({
		"id" : id,
		"name" : name,
		"type" : typeId,
		"version" : version
	});
	
	document.getElementById('hidden_added_objects').setAttribute('value',
			JSON.stringify(added_objects));
}

function deleteObject(index) {
	var table = document.getElementById("added_objects");

	table.deleteRow(index);
	setStyleTable("added_objects");
	
	if(added_objects[index - 1].id !== null){
		deleted_objects.push({"id": added_objects[index - 1].id});
	}
	
	added_objects = deleteIndex(added_objects, index - 1);
	document.getElementById('hidden_added_objects').setAttribute('value',
			JSON.stringify(added_objects));
	document.getElementById('hidden_deleted_objects').setAttribute('value',
			JSON.stringify(deleted_objects));
}

function readFile() {
	var element = document.getElementById('objects_file');
	var file = element.files[0];
	
	element.value = null;

	if (file) {
		var reader = new FileReader();
		reader.readAsText(file, "UTF-8");
		reader.onload = function(evt) {
			parseObjectsFile(evt.target.result);
		};
		
		reader.onerror = function(evt) {
			alert("error reading file");
		};
	}
}

function parseObjectsFile(text) {
	var lines = text.match(/[^\r\n]+/g);

	for (var i = 0; i < lines.length; i++) {
		var cols = lines[i].split(";");
		var name = cols[0];
		var type = cols[1];
		var version = cols[2];
		var isValidObject = isValidObjectLoaded(name, type, version, i + 1);

		if (!isValidObject) {
			break;
		}
	}

	if (isValidObject) {
		for (var i = 0; i < lines.length; i++) {
			var cols = lines[i].split(";");
			var name = cols[0];
			var typeName = cols[1];
			var version = cols[2];
			
			addObject(null, name, getObjectTypeId(typeName), typeName, version);
		}
	}
}

function getObjectTypeId(objectTypeName) {
	var objectTypeId = null;
	
	for (var i = 0; i < object_types_list.length; i++) {
		var type = object_types_list[i];
		
		if (type.object_type_name === objectTypeName.trim().toUpperCase()) {
			objectTypeId = type.object_type_id;
			break;
		}
	}
	
	return objectTypeId;
}

function getObjectTypeName(objectTypeId) {
	var objectTypeName = null;

	for (var i = 0; i < object_types_list.length; i++) {
		var type = object_types_list[i];

		if (type.object_type_id === objectTypeId) {
			objectTypeName = type.object_type_name;
			break;
		}
	}

	return objectTypeName;
}

function isValidObject(name, type, version) {
	var validations = true;
	
	clearElement(name, false);
	clearElement(type, false);
	clearElement(version, false);

	validations &= !isEmpty(type, type.value, "El tipo del objeto que intenta agregar no es valido");
	validations &= !isInvalidText(name, name.value, /^([\d\w_\-])+[^\.]$/i, "El nombre del objeto que intenta agregar no es valido");
	validations &= !isInvalidText(version, version.value, /^[1-9][\d]*$|^0$/i, "La version del objeto que intenta agregar no es valida");
	validations &= !isObjectAdded(name, name.value, "El objeto que intenta agregar ya se encuentra en la lista");
	
	flushMessages();

	return validations;
}

function isValidObjectLoaded(name, type, version, line) {
	var validations = true;

	validations &= !isInvalidText(null, type, /^[a-z]+$/i, "El tipo del objeto que intenta agregar en la linea "+ line + " no es valido");
	validations &= !isInvalidText(null, name, /^([\d\w_\-])+[^\.]$/i, "El nombre del objeto que intenta agregar en la linea "+ line + " no es valido");
	validations &= !isInvalidText(null, version, /^[1-9][\d]*$|^0$/i, "La version del objeto que intenta agregar en la linea "+ line + " no es valida");
	validations &= !isObjectAdded(null, name, "El objeto que intenta agregar en la linea "+ line + " ya se encuentra en la lista");
	
	if(getObjectTypeId(type) === null){
		validations = false;
		addMessage("El tipo del objeto que intenta agregar en la linea "+ line + " no existe");
	}
	
	flushMessages();
	
	return validations;
}

function isObjectAdded(element, objectName, tip) {
	var isObjectAdded = false;
	
	for (var i = 0; i < added_objects.length; i++) {
		var object = added_objects[i];
		
		if (object.name === objectName.trim().toUpperCase()) {
			isObjectAdded = true;
			break;
		}
	}
	
	if (isObjectAdded) {
		addMessage(tip);
	}
	
	elementErrorClass(element, isObjectAdded);
	
	return isObjectAdded;
}

function setStyleTable(tableId) {
	var table = document.getElementById(tableId);
	var rows = table.rows;

	if (rows.length == 1) {
		table.style.display = "none";
	} else {
		for (var i = 1; i < rows.length; i++) {
			if (rows[i].rowIndex % 2 == 0) {
				rows[i].className = "alt";
			} else {
				rows[i].className = "";
			}
		}

		table.style.display = "table";
	}
}

function deleteIndex(array, index) {
	var arrayCopy = [];

	for (var i = 0; i < array.length; i++) {
		if (i != index) {
			arrayCopy.push(array[i]);
		}
	}

	return arrayCopy;
}

function displayElementInState(listItemStates, itemState, elementId) {
	element = document.getElementById(elementId);	

	if (element !== null){
		if (listItemStates.indexOf(itemState) > -1) {
			element.style.display = '';
		} else {
			element.style.display = 'none';
		}
	}
}

function showElementsOnState(state) {
	displayElementInState(["5", "33"], state, "td_description_change");
	displayElementInState(["5", "33"], state, "td_item_added_objects");
	displayElementInState(["5", "33"], state, "td_suggested_tests");
	displayElementInState(["8", "47"], state, "td_item_added_repo");
	displayElementInState(["7"], state, "td_solution_type");
}

function addRepoItem() {
	var repoIndex = document.getElementById("repo_name");
	var repo= repoIndex.options[repoIndex.selectedIndex];
	var commit = document.getElementById("repo_commit");
	var observation = document.getElementById("repo_observation");

	addRepo(null, repo.text, repoIndex.value, commit.value, observation.value);
	repoIndex.value = "1";
	commit.value = "";
	observation.value = "";
  
//	addObject(null, repo.value, repoIndex.text, commit.value, observation.value);
}

function addRepo(id, repo, repoIndex, commit, observation){
	var table = document.getElementById("added_repo");
	var row = table.insertRow();
	var repoCell = row.insertCell(0);
	var commitCell = row.insertCell(1);
	var observationCell = row.insertCell(2);
	var deleteIconCell = row.insertCell(3);
	
	repo = repo.trim();
	commit = commit.trim();
	observation = observation.trim();

	repoCell.innerHTML = repo;
	commitCell.innerHTML = commit;
	observationCell.innerHTML = observation;
	if (id == null){
		deleteIconCell.innerHTML = '<img src="./images/trash_small.gif" width="16" height="16" alt="edit" onclick="deleteRepo(this.parentNode.parentNode.rowIndex);" border="0" style="cursor: pointer;">';
	}
	setStyleTable("added_repo");

	added_repo.push({
		"id" : id,
		"repoIndex" : repoIndex,
		"commit" : commit,
		"obsevation" : observation
	});
	
	document.getElementById('hidden_added_repo').setAttribute('value',
			JSON.stringify(added_repo));
}

function deleteRepo(index) {
	var table = document.getElementById("added_repo");

	table.deleteRow(index);
	setStyleTable("added_repo");
	
	if(added_repo[index - 1].id !== null){
		deleted_repo.push({"id": added_repo[index - 1].id});
	}
	
	added_repo = deleteIndex(added_repo, index - 1);
	document.getElementById('hidden_added_repo').setAttribute('value',
			JSON.stringify(added_repo));
	document.getElementById('hidden_deleted_repo').setAttribute('value',
			JSON.stringify(deleted_repo));
}

function loadRepositoriesList() {
	for (var i = 0; i < item_repositories.length; i++) {
		var repo = item_repositories[i];

		addrepo(repo.item_repository_id, repo.repository_name, repo.repository_commit, repo.observation);
	}
}


(function(){
  const top    = document.querySelector('.helpdesk-scroll-top');
  const inner  = document.querySelector('.helpdesk-scroll-top-inner');
  const bottom = document.querySelector('.helpdesk-table-scroll');

  if(!top || !inner || !bottom) return;

  function syncWidth(){
    inner.style.width = bottom.scrollWidth + 'px';
  }
  syncWidth();
  window.addEventListener('resize', syncWidth);

  top.addEventListener('scroll', () => bottom.scrollLeft = top.scrollLeft);
  bottom.addEventListener('scroll', () => top.scrollLeft = bottom.scrollLeft);

  if (window.ResizeObserver) {
    new ResizeObserver(syncWidth).observe(bottom);
  }
})();
